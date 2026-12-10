// Weekly leaderboard bot, run by .github/workflows/scores.yml.
// A score is a new issue titled "[Score] <board> <number>", opened from a game's "Post to leaderboard" button.
// Boards: hl (Higher or Lower best run), daily (daily game streak), emoji (emoji puzzle streak).
// Each GitHub account keeps its best score per board per week. Names shown are GitHub usernames.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const event = process.env.GITHUB_EVENT_PATH ? JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
const issue = event.issue, repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'inherit' });
const GAME_START = Date.UTC(2026, 11, 1), MIN_AGE_DAYS = 14;
const BOARDS = { hl: { name: 'Higher or Lower', max: () => 300 }, daily: { name: 'Daily game streak', max: () => Math.floor((Date.now() - GAME_START) / 864e5) + 1 }, emoji: { name: 'Emoji puzzle streak', max: () => Math.floor((Date.now() - GAME_START) / 864e5) + 1 } };
async function api(method, url, body) {
  const r = await fetch('https://api.github.com' + url, { method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'inkdex-bot' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${url}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
const reply = t => api('POST', `/repos/${repo}/issues/${issue.number}/comments`, { body: t });
const close = r => api('PATCH', `/repos/${repo}/issues/${issue.number}`, { state: 'closed', state_reason: r });
function weekKey(d = new Date()) { // ISO week, e.g. 2026-W50
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return y + '-W' + String(w).padStart(2, '0');
}
module.exports = { weekKey, BOARDS };
if (require.main === module) (async () => {
  const who = issue.user.login;
  const m = issue.title.match(/^\[score\]\s*(\w+)\s+(\d{1,4})\b/i);
  const b = m && BOARDS[m[1].toLowerCase()], v = m ? +m[2] : 0;
  if (!b) { await reply(`Hi @${who}! I couldn't read that score. Use the "Post to leaderboard" button at the end of a game on Inkdex.`); return close('not_planned'); }
  if (v < 1 || v > b.max()) { await reply(`Hi @${who}! A ${b.name} score of ${v} isn't possible yet, so it wasn't posted.`); return close('not_planned'); }
  const user = await api('GET', `/users/${who}`);
  if (Date.now() - Date.parse(user.created_at) < MIN_AGE_DAYS * 864e5) { await reply(`Thanks @${who}! To keep the leaderboard fair, accounts need to be at least ${MIN_AGE_DAYS} days old.`); return close('not_planned'); }
  const wk = weekKey(), file = path.join(root, 'data', 'scores', wk + '.json'), key = m[1].toLowerCase();
  git('config', 'user.name', 'Inkdex bot'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  let improved = false, rank = 0;
  for (let tryNo = 1; ; tryNo++) {
    git('fetch', '-q', 'origin', 'main'); git('reset', '-q', '--hard', 'origin/main');
    const S = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    S[key] = S[key] || {};
    improved = !S[key][who] || v > S[key][who].v;
    if (improved) S[key][who] = { v, t: new Date().toISOString() };
    rank = Object.values(S[key]).filter(x => x.v > S[key][who].v).length + 1;
    if (!improved) break;
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(S, null, 1) + '\n');
    execFileSync('node', ['tools/build-pages.js'], { cwd: root, stdio: 'inherit' });
    git('add', '-A'); git('commit', '-q', '-m', `Leaderboard: ${who} ${v} on ${key} (#${issue.number})`);
    try { git('push', '-q', 'origin', 'HEAD:main'); break; } catch (e) { if (tryNo >= 6) throw e; await new Promise(r => setTimeout(r, 2000 * tryNo + Math.random() * 3000)); }
  }
  await reply(improved ? `🏆 Posted, @${who}! **${v}** on ${b.name}: you're **#${rank}** this week. Live board (updates in a minute or two): https://inkdexmanga.github.io/leaderboard/` : `Nice try @${who}! Your best this week on ${b.name} is already higher, so it stays. You're #${rank}. https://inkdexmanga.github.io/leaderboard/`);
  await close('completed');
})().catch(e => { console.error(e); process.exit(1); });
