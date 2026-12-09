// Manga of the Month vote counter, run by .github/workflows/votes.yml.
// A vote is a new issue titled "[Vote] <series title>". One vote per GitHub account per month:
// voting again that month moves your vote. The bot records it, rebuilds the site and closes the issue.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const issue = event.issue, repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
const MIN_AGE_DAYS = 14;
const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'inherit' });

async function api(method, url, body) {
  const r = await fetch('https://api.github.com' + url, { method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'inkdex-bot' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${url}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
const reply = text => api('POST', `/repos/${repo}/issues/${issue.number}/comments`, { body: text });
const close = reason => api('PATCH', `/repos/${repo}/issues/${issue.number}`, { state: 'closed', state_reason: reason });

function series() {
  // Same extraction trick as build-pages.js: read titles and slugs from the generated pages list.
  const dir = path.join(root, 'manga');
  return fs.readdirSync(dir).filter(d => fs.existsSync(path.join(dir, d, 'index.html'))).map(d => {
    const h = fs.readFileSync(path.join(dir, d, 'index.html'), 'utf8');
    const t = (h.match(/<h1 class="d">Where to read <span>([^<]+)<\/span>/) || [])[1];
    return t && { slug: d, title: t.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"') };
  }).filter(Boolean);
}
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

(async () => {
  const who = issue.user.login;
  const want = issue.title.replace(/^\[vote\]\s*/i, '').trim();
  const all = series();
  const pick = all.find(s => norm(s.title) === norm(want)) || all.find(s => s.slug === norm(want)) || all.find(s => (issue.body || '').includes('/manga/' + s.slug + '/'));
  if (!pick) {
    await reply(`Hi @${who}! I couldn't match **${want || '(no title)'}** to a series on Inkdex, so no vote was counted. Pick one from the list at https://inkdexmanga.github.io/vote/ and try again.`);
    return close('not_planned');
  }
  const user = await api('GET', `/users/${who}`);
  if (Date.now() - Date.parse(user.created_at) < MIN_AGE_DAYS * 864e5) {
    await reply(`Thanks @${who}! To keep the vote fair, accounts need to be at least ${MIN_AGE_DAYS} days old. Come back soon!`);
    return close('not_planned');
  }
  const month = new Date().toISOString().slice(0, 7);
  const file = path.join(root, 'data', 'votes', month + '.json');
  git('config', 'user.name', 'Inkdex bot'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  let votes, before;
  // Votes can arrive at the same moment, so start from the latest main and retry if someone pushed first.
  for (let tryNo = 1; ; tryNo++) {
    git('fetch', '-q', 'origin', 'main'); git('reset', '-q', '--hard', 'origin/main');
    votes = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    before = votes[who];
    votes[who] = pick.slug;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(votes, null, 1) + '\n');
    execFileSync('node', ['tools/build-pages.js'], { cwd: root, stdio: 'inherit' });
    git('add', '-A'); git('commit', '-q', '-m', `Manga of the Month: vote for ${pick.title} (#${issue.number})`);
    try { git('push', '-q', 'origin', 'HEAD:main'); break; } catch (e) { if (tryNo >= 6) throw e; await new Promise(r => setTimeout(r, 2000 * tryNo + Math.random() * 3000)); }
  }
  const n = Object.values(votes).filter(v => v === pick.slug).length;
  await reply(`🗳️ Vote counted, @${who}! **${pick.title}** now has ${n} vote${n === 1 ? '' : 's'} this month.${before && before !== pick.slug ? ' (Your earlier vote this month was moved here.)' : ''}\n\nSee the live standings in a minute or two: https://inkdexmanga.github.io/vote/`);
  await close('completed');
})().catch(e => { console.error(e); process.exit(1); });
