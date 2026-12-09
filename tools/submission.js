#!/usr/bin/env node
// Creator Corner bot, run by GitHub Actions.
//   node tools/submission.js check    -> checks a new or edited submission and replies with a checklist
//   node tools/submission.js publish  -> publishes an approved submission to the site
//   node tools/submission.js grant    -> owner's `/coins N` comment adds coins
//   node tools/submission.js boost    -> creator's `/boost` comment puts their series at the top of the feeds for 24 hours
// Reads the issue from GITHUB_EVENT_PATH and talks to GitHub with GITHUB_TOKEN. No dependencies.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const mode = process.argv[2];
const root = path.join(__dirname, '..');
const event = process.env.GITHUB_EVENT_PATH ? JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
const issue = event.issue;
const repo = process.env.GITHUB_REPOSITORY;
const token = process.env.GITHUB_TOKEN;
const SITE = 'https://inkdexmanga.github.io/';
const MARK = '<!-- inkdex-bot -->';
const MIN_PAGES = 4, MIN_WIDTH = 800, MAX_BYTES = 15 * 1024 * 1024, MAX_PAGES = 80;

async function gh(method, url, body) {
  const r = await fetch('https://api.github.com/repos/' + repo + url, {
    method,
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'inkdex-bot' },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) throw new Error(`${method} ${url}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}

// Issue forms render as "### Label\n\nvalue" blocks.
function parseForm(body) {
  const out = {};
  for (const part of (body || '').split(/^### /m).slice(1)) {
    const nl = part.indexOf('\n');
    const label = part.slice(0, nl).trim();
    const value = part.slice(nl + 1).trim();
    out[label] = value === '_No response_' ? '' : value;
  }
  return out;
}
const field = (f, start) => { const k = Object.keys(f).find(k => k.toLowerCase().startsWith(start)); return k ? f[k] : ''; };

const ALLOWED_HOSTS = ['github.com', 'user-images.githubusercontent.com', 'private-user-images.githubusercontent.com'];
function imageUrls(text) {
  const urls = [];
  const re = /!\[[^\]]*\]\((https:\/\/[^)\s]+)\)|<img[^>]*?src="(https:\/\/[^"]+)"/g;
  let m;
  while ((m = re.exec(text))) {
    const u = m[1] || m[2];
    try {
      const h = new URL(u);
      if (ALLOWED_HOSTS.includes(h.hostname) && (h.hostname !== 'github.com' || h.pathname.startsWith('/user-attachments/'))) urls.push(u);
    } catch {}
  }
  return urls;
}

// Read the real type and size from the file's own bytes.
function inspect(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { ext: 'png', w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const mk = b[i + 1];
      if (mk >= 0xc0 && mk <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mk)) return { ext: 'jpg', h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      if (mk === 0xd8 || mk === 0x01 || (mk >= 0xd0 && mk <= 0xd7)) { i += 2; continue; }
      i += 2 + b.readUInt16BE(i + 2);
    }
    return { ext: 'jpg', w: 0, h: 0 };
  }
  if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const c = b.toString('ascii', 12, 16);
    if (c === 'VP8X') return { ext: 'webp', w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (c === 'VP8 ') return { ext: 'webp', w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (c === 'VP8L') { const v = b.readUInt32LE(21); return { ext: 'webp', w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
  }
  return null;
}

async function download(u) {
  const r = await fetch(u, { headers: { 'User-Agent': 'inkdex-bot' }, redirect: 'follow' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const len = +r.headers.get('content-length') || 0;
  if (len > MAX_BYTES) throw new Error('file is over 15 MB');
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length > MAX_BYTES) throw new Error('file is over 15 MB');
  return b;
}


// ===== Coins =====
// First publish per GitHub account is free. After that each publish (new series or chapter) costs
// publishCost coins. Coins are bought with Stripe Payment Links that ask for the buyer's GitHub
// username; the bot reads completed purchases from Stripe (STRIPE_KEY secret, read-only key).
// Spending is recorded in community/ledger.json. With no links or key set, posting is free.
const COINS = JSON.parse(fs.readFileSync(path.join(root, 'community', 'coins-config.json'), 'utf8'));
const LEDGER_PATH = path.join(root, 'community', 'ledger.json');
// Cash App mode: buyers pay the $cashtag and the owner grants coins with a `/coins` comment.
const cashMode = () => !!COINS.cashapp;
const paidMode = () => COINS.packs.some(p => p.url) && (cashMode() || !!process.env.STRIPE_KEY);
const ownerLogin = () => (repo || '').split('/')[0].toLowerCase();
const cleanName = s => String(s || '').trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').replace(/\/.*$/, '').toLowerCase();

async function purchasedCoins(login) {
  let total = 0, after = '';
  for (let page = 0; page < 50; page++) {
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions?status=complete&limit=100' + (after ? '&starting_after=' + after : ''), { headers: { Authorization: 'Bearer ' + process.env.STRIPE_KEY } });
    if (!r.ok) throw new Error('Stripe ' + r.status);
    const j = await r.json();
    for (const sess of j.data) {
      if (sess.payment_status !== 'paid') continue;
      const names = (sess.custom_fields || []).map(f => cleanName(f.text && f.text.value));
      if (!names.includes(login.toLowerCase())) continue;
      const pack = COINS.packs.find(p => p.cents === sess.amount_total);
      if (pack) total += pack.coins;
    }
    if (!j.has_more || !j.data.length) break;
    after = j.data[j.data.length - 1].id;
  }
  return total;
}

async function coinStatus(login) {
  const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
  const me = ledger[login.toLowerCase()] || { freeUsed: false, spent: 0 };
  if (!paidMode() || login.toLowerCase() === ownerLogin()) return { paid: false, me, ledger, canPublish: true, free: true };
  if (!me.freeUsed) return { paid: true, me, ledger, canPublish: true, free: true };
  const bought = (me.granted || 0) + (process.env.STRIPE_KEY && !cashMode() ? await purchasedCoins(login) : 0);
  const balance = bought - (me.spent || 0);
  return { paid: true, me, ledger, bought, balance, canPublish: balance >= COINS.publishCost, free: false };
}
function spendCoin(cs, login) {
  const me = cs.me;
  if (cs.paid) { if (cs.free) me.freeUsed = true; else me.spent = (me.spent || 0) + COINS.publishCost; }
  else me.freeUsed = true;
  me.published = (me.published || 0) + 1;
  cs.ledger[login.toLowerCase()] = me;
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(cs.ledger, null, 2) + '\n');
}
const buyLinks = () => COINS.packs.filter(p => p.url).map(p => `[${p.coins} coins for $${(p.cents / 100).toFixed(2)}](${p.url})`).join(' · ');
function coinLine(cs) {
  if (!cs.paid) return null;
  if (cs.free) return { pass: true, text: 'This is your free publish 🎁' };
  if (cs.canPublish) return { pass: true, text: `Coins: you have ${cs.balance}. Publishing this costs ${COINS.publishCost}.` };
  return { pass: false, text: `Coins: you've used your free publish, and each new series or chapter costs ${COINS.publishCost} coins. You have ${Math.max(0, cs.balance)}.<br>Buy coins: ${buyLinks()}<br>${cashMode() ? `<br>**How to buy:**<br>1. Tap a pack above to pay on Cash App.<br>2. ⚠️ **In the Cash App note ("For"), type your GitHub username: \`${issue.user.login}\`.** Without it, we can't tell who paid.<br>3. Comment **paid** here. Your coins are added, usually within a day, and this check runs again by itself.` : `At checkout, type your GitHub username **${issue.user.login}** so the coins reach you. Then edit this post (or add a comment) to re-check.`}` };
}

async function check() {
  const f = parseForm(issue.body);
  const title = field(f, 'title'), creator = field(f, 'creator'), rating = field(f, 'content rating');
  const genres = field(f, 'genres'), blurb = field(f, 'short description'), pagesText = field(f, 'cover and pages');
  const link = field(f, 'your social'), rules = field(f, 'requirements');
  const chAns = field(f, 'weekly challenge'), aiAns = field(f, 'did you use ai'), about = field(f, 'about you').replace(/^_no response_$/i, '').trim();
  const res = [], files = [];
  const ok = (pass, text) => res.push({ pass, text });

  ok(!!title && title.length <= 80, 'Has a title (80 characters max)');
  ok(!!creator && creator.length <= 60, 'Has a creator or pen name');
  ok(['All ages', 'Teen (13+)'].includes(rating), 'Rating is All ages or Teen (13+)');
  ok(!!genres, 'Lists at least one genre');
  ok(!!blurb && blurb.length >= 20 && blurb.length <= 600, 'Has a short description (20 to 600 characters)');
  ok(!link || /^https:\/\/\S+$/.test(link), 'Social link, if given, is a single https:// link');
  ok((rules.match(/- \[x\]/gi) || []).length >= 4, 'All four requirement boxes are ticked');
  ok(!aiAns || /^(no|yes)/i.test(aiAns), 'Says whether AI was used');
  ok(about.length <= 300, 'About you is 300 characters or less');

  const urls = imageUrls(pagesText);
  ok(urls.length >= MIN_PAGES + 1, `Has a cover plus at least ${MIN_PAGES} pages (found ${urls.length} image${urls.length === 1 ? '' : 's'})`);
  ok(urls.length <= MAX_PAGES + 1, `No more than ${MAX_PAGES} pages per chapter`);
  const bad = [];
  for (const [i, u] of urls.slice(0, MAX_PAGES + 1).entries()) {
    const name = i === 0 ? 'Cover' : 'Page ' + i;
    try {
      const b = await download(u);
      const info = inspect(b);
      if (!info) { bad.push(`${name}: not a PNG, JPG or WebP image`); continue; }
      if (info.w && info.w < MIN_WIDTH) bad.push(`${name}: ${info.w}px wide, needs at least ${MIN_WIDTH}px`);
      files.push({ buf: b, ...info });
    } catch (e) { bad.push(`${name}: could not download (${e.message})`); }
  }
  ok(urls.length > 0 && bad.length === 0, `Every image is a PNG, JPG or WebP at least ${MIN_WIDTH}px wide${bad.length ? ':<br>• ' + bad.join('<br>• ') : ''}`);
  let cs = null;
  try { cs = await coinStatus(issue.user.login); const cl = coinLine(cs); if (cl) res.push(cl); }
  catch (e) { res.push({ pass: false, text: 'Could not check your coin balance right now (' + e.message + '). It will be retried.' }); }
  return { pass: res.every(r => r.pass), res, form: { title, creator, rating, genres, blurb, link, ai: /^yes/i.test(aiAns), about, challenge: /^yes/i.test(chAns) }, files, cs };
}

async function upsertComment(text) {
  const comments = await gh('GET', `/issues/${issue.number}/comments?per_page=100`);
  const mine = comments.find(c => c.body.includes(MARK) && c.user.type === 'Bot');
  const body = MARK + '\n' + text;
  if (mine) await gh('PATCH', `/issues/comments/${mine.id}`, { body });
  else await gh('POST', `/issues/${issue.number}/comments`, { body });
}
async function setLabel(add, remove) {
  for (const l of remove) { try { await gh('DELETE', `/issues/${issue.number}/labels/${encodeURIComponent(l)}`); } catch {} }
  if (add) await gh('POST', `/issues/${issue.number}/labels`, { labels: [add] });
}
const table = res => res.map(r => `${r.pass ? '✅' : '❌'} ${r.text}`).join('\n');

async function runCheck() {
  const c = await check();
  if (c.pass) {
    await upsertComment(`## Automatic check passed ✅\n\n${table(c.res)}\n\nThanks for submitting! Your manga now goes to a person for a final look at the art and content. That usually takes a few days. You'll get a reply here when it's live.`);
    await setLabel('checks-passed', ['needs-changes']);
  } else {
    await upsertComment(`## A few things need fixing ❌\n\n${table(c.res)}\n\nEdit your submission (the ··· menu at the top of this post → **Edit**) to fix the items marked ❌. It will be checked again automatically when you save.\n\nRules: ${SITE}creators/#rules`);
    await setLabel('needs-changes', ['checks-passed']);
  }
}

const slugify = s => s.toLowerCase().replace(/&/g, 'and').replace(/['’!]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'work';

async function runPublish() {
  const c = await check();
  if (!c.pass) {
    await upsertComment(`## Can't publish yet ❌\n\nThis was approved, but the automatic check found problems:\n\n${table(c.res)}\n\nPlease edit your submission to fix them.`);
    await setLabel('needs-changes', ['approved', 'checks-passed']);
    return;
  }
  const worksPath = path.join(root, 'community', 'works.json');
  const works = JSON.parse(fs.readFileSync(worksPath, 'utf8'));
  const [cover, ...pages] = c.files;
  const writePages = dir => { fs.mkdirSync(dir, { recursive: true }); return pages.map((p, i) => { const nm = `${i + 1}.${p.ext}`; fs.writeFileSync(path.join(dir, nm), p.buf); return nm; }); };
  // Same title from the same GitHub account = the next chapter of an existing work.
  const existing = works.find(w => w.title.toLowerCase() === c.form.title.toLowerCase() && w.submitter && w.submitter === issue.user.login);
  if (existing) {
    const num = existing.chapters.length + 1;
    existing.chapters.push({ title: 'Chapter ' + num, pages: writePages(path.join(root, 'community', existing.slug, String(num))) });
    existing.status = 'Ongoing';
    if (c.form.ai) existing.ai = true;
    if (c.form.about) existing.about = c.form.about;
    return finish(works, worksPath, c, existing.slug, `chapter ${num} of `);
  }
  let slug = slugify(c.form.title), n = 2;
  while (works.some(w => w.slug === slug) || fs.existsSync(path.join(root, 'community', slug))) slug = slugify(c.form.title) + '-' + n++;
  const dir = path.join(root, 'community', slug);
  const names = writePages(path.join(dir, '1'));
  fs.writeFileSync(path.join(dir, 'cover.' + cover.ext), cover.buf);
  works.push({
    slug, title: c.form.title, creator: c.form.creator, creatorLink: c.form.link || '',
    genres: c.form.genres.split(',').map(s => s.trim()).filter(Boolean).slice(0, 4),
    rating: c.form.rating === 'Teen (13+)' ? 'Teen 13+' : 'All ages',
    status: /one[- ]?shot/i.test(c.form.blurb) ? 'Complete' : 'Ongoing',
    blurb: c.form.blurb.replace(/\s+/g, ' '), cover: 'cover.' + cover.ext,
    added: new Date().toISOString().slice(0, 10), issue: issue.number, submitter: issue.user.login,
    ai: c.form.ai, about: c.form.about,
    ...(c.form.challenge ? { challenge: 'w' + require('./challenge.js').weekNo() } : {}),
    chapters: [{ title: 'The beginning', pages: names }]
  });
  return finish(works, worksPath, c, slug, '');
}

async function finish(works, worksPath, c, slug, what) {
  fs.writeFileSync(worksPath, JSON.stringify(works, null, 2) + '\n');
  spendCoin(c.cs, issue.user.login);
  execFileSync('node', ['tools/build-pages.js'], { cwd: root, stdio: 'inherit' });
  const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'inherit' });
  git('config', 'user.name', 'Inkdex bot'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  git('add', '-A'); git('commit', '-q', '-m', `Creator Corner: publish ${what}${c.form.title} (#${issue.number})`);
  git('pull', '--rebase', '-q', 'origin', 'main'); git('push', '-q', 'origin', 'HEAD:main');
  const live = `${SITE}community/${slug}/`;
  await upsertComment(`## Published 🎉\n\n${what ? what[0].toUpperCase() + what.slice(1) : ''}**${c.form.title}** is now live on Inkdex Creator Corner:\n${live}\n\nIt can take a couple of minutes to appear. Share the link with your readers! 🚀 **Boost it:** comment `/boost` on this issue once a day to put your series at the top of Creator Corner for 24 hours. To add the next chapter, submit it from this same GitHub account with the exact same title (the cover image can be the same). To have your work taken down at any time, open a new issue and ask.`);
  await setLabel('published', ['checks-passed']);
  await gh('PATCH', `/issues/${issue.number}`, { state: 'closed', state_reason: 'completed' });
}

// Owner command: `/coins 100` grants coins to the submission's author, `/coins @name 100` to anyone.
async function runGrant() {
  const body = (process.env.COMMENT_BODY || '').trim();
  const m = body.match(/^\/coins\s+(?:@?([A-Za-z0-9-]+)\s+)?(-?\d{1,5})\b/);
  if (!m) return;
  const who = (m[1] || issue.user.login).toLowerCase(), n = parseInt(m[2], 10);
  const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
  const me = ledger[who] || { freeUsed: false, spent: 0 };
  me.granted = (me.granted || 0) + n;
  ledger[who] = me;
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2) + '\n');
  const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'inherit' });
  git('config', 'user.name', 'Inkdex bot'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  git('add', LEDGER_PATH); git('commit', '-q', '-m', `Creator Corner: ${n} coins for ${who} (#${issue.number})`);
  git('pull', '--rebase', '-q', 'origin', 'main'); git('push', '-q', 'origin', 'HEAD:main');
  await gh('POST', `/issues/${issue.number}/comments`, { body: `🪙 Added **${n} coins** for @${who}. Balance: ${(me.granted || 0) - (me.spent || 0)} coins. Thanks for supporting Inkdex!` });
  if (who === issue.user.login.toLowerCase() && issue.state === 'open') await runCheck();
}

// Creator command: `/boost` on your own submission puts that series at the top of every
// Creator Corner feed for 24 hours. Each creator gets one boost per day, free.
const BOOST_MS = 24 * 3600 * 1000;
async function runBoost() {
  const who = ((event.comment && event.comment.user && event.comment.user.login) || '').toLowerCase();
  const author = issue.user.login.toLowerCase();
  const say = body => gh('POST', `/issues/${issue.number}/comments`, { body });
  if (who !== author && who !== ownerLogin()) return say(`Only @${issue.user.login}, who submitted this series, can boost it.`);
  const worksPath = path.join(root, 'community', 'works.json');
  const works = JSON.parse(fs.readFileSync(worksPath, 'utf8'));
  const title = (field(parseForm(issue.body || ''), 'title') || '').trim().toLowerCase();
  const w = works.find(x => x.issue === issue.number) || works.find(x => (x.submitter || '').toLowerCase() === author && x.title.toLowerCase() === title);
  if (!w) return say(`🚀 Boosts are for published series. Once **this** submission is approved and live, comment \`/boost\` here.`);
  const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
  const me = ledger[author] || { freeUsed: false, spent: 0 };
  const now = Date.now(), wait = me.lastBoost ? Date.parse(me.lastBoost) + BOOST_MS - now : 0;
  if (wait > 0 && who !== ownerLogin()) {
    const mins = Math.ceil(wait / 60000), h = Math.floor(mins / 60), m = mins % 60;
    return say(`⏳ You already used today's boost. You can boost again in **${h ? h + 'h ' : ''}${m}m**. (One boost per creator per day.)`);
  }
  w.boostedAt = new Date(now).toISOString();
  w.boosts = (w.boosts || 0) + 1;
  me.lastBoost = w.boostedAt;
  ledger[author] = me;
  fs.writeFileSync(worksPath, JSON.stringify(works, null, 2) + '\n');
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2) + '\n');
  execFileSync('node', ['tools/build-pages.js'], { cwd: root, stdio: 'inherit' });
  const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'inherit' });
  git('config', 'user.name', 'Inkdex bot'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  git('add', '-A'); git('commit', '-q', '-m', `Creator Corner: boost ${w.title} (#${issue.number})`);
  git('pull', '--rebase', '-q', 'origin', 'main'); git('push', '-q', 'origin', 'HEAD:main');
  await say(`🚀 **${w.title}** is boosted! For the next 24 hours it shows at the top of Creator Corner and the Inkdex home page, with a Boosted badge.\n\n${SITE}creators/\n\nIt can take a couple of minutes to appear. Come back tomorrow and comment \`/boost\` again to keep it on top.`);
}

module.exports = { parseForm, field, imageUrls, inspect };
if (require.main === module) (mode === 'publish' ? runPublish : mode === 'grant' ? runGrant : mode === 'boost' ? runBoost : runCheck)().catch(async e => {
  console.error(e);
  try { await upsertComment(`## Something went wrong on our side ⚠️\n\nThe automatic bot hit an error. A person will take a look.\n\n<sub>${String(e.message).slice(0, 200).replace(/[<>]/g, '')}</sub>`); } catch {}
  process.exit(1);
});
