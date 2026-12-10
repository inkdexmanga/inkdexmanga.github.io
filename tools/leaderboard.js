// /leaderboard/: this week's top scores (data/scores/YYYY-Www.json, written by tools/scores.js) and last week's champions.
const fs = require('fs'), path = require('path');
const { weekKey, BOARDS } = require('./scores.js');
const LB_URL = (board, v) => 'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new?title=' + encodeURIComponent(`[Score] ${board} ${v}`) + '&body=' + encodeURIComponent('Posting my score to the Inkdex weekly leaderboard. Just press "Create" and the bot adds it in about a minute. Your GitHub username is shown on the board.');
module.exports = ({ page, esc, SITE, root }) => {
  const rel = '../', url = SITE + 'leaderboard/';
  const wk = weekKey(), lastWk = weekKey(new Date(Date.now() - 7 * 864e5));
  const read = k => { const f = path.join(root, 'data', 'scores', k + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; };
  const cur = read(wk), last = read(lastWk);
  const top = (S, b) => Object.entries(S[b] || {}).sort((x, y) => y[1].v - x[1].v || x[1].t.localeCompare(y[1].t));
  const GAME = { hl: ['⬆️', 'higher-lower/'], daily: ['🎯', 'daily/'], emoji: ['😀', 'emoji/'] };
  const boards = Object.keys(BOARDS).map(b => { const rows = top(cur, b).slice(0, 10), champ = top(last, b)[0];
    return `<section class="lbb"><h2 class="d">${GAME[b][0]} ${esc(BOARDS[b].name)}</h2>${champ ? `<p class="note">Last week's champion: 👑 <b>${esc(champ[0])}</b> (${champ[1].v})</p>` : ''}${rows.length ? `<ol class="lbl">${rows.map(([u, x], i) => `<li><span class="lbr">${['🥇', '🥈', '🥉'][i] || i + 1}</span><a href="https://github.com/${esc(u)}" rel="noopener nofollow ugc" target="_blank">${esc(u)}</a><b>${x.v}</b></li>`).join('')}</ol>` : `<p>No scores yet this week. Top spot is open!</p>`}<a class="lbgo" href="${rel}${GAME[b][1]}">Play ${esc(BOARDS[b].name.replace(' streak', ''))} →</a></section>`; }).join('');
  const body = `<style>
.lbw{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}.lbb{border:3px solid var(--edge);border-radius:18px;padding:16px;background:var(--card);box-shadow:5px 5px 0 var(--edge)}.lbb h2{margin:0 0 6px;font-size:22px}
.lbl{list-style:none;padding:0;margin:10px 0;display:grid;gap:6px}.lbl li{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;background:var(--bg2)}.lbl a{font-weight:800;text-decoration:none;overflow:hidden;text-overflow:ellipsis}.lbr{font-weight:900;text-align:center}.lbl b{font-size:18px}
.lbgo{display:inline-block;font-weight:900;text-decoration:none;border:2px solid var(--edge);border-radius:10px;padding:8px 12px;margin-top:4px}
</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / Leaderboard</p>
<h1 class="d">Weekly <span>leaderboard</span></h1>
<p class="lede">The best Inkdex players this week. Finish a game, tap <b>🏆 Post to leaderboard</b>, then press <b>Create</b> on GitHub (free account). The board resets every Monday.</p>
<div class="lbw">${boards}</div>
<p class="note" style="margin-top:18px">Scores are posted by players from their own game. Impossible scores are rejected, and cheaters get removed. Accounts must be 14+ days old.</p>`;
  return page({ title: 'Inkdex Weekly Leaderboard: Top Manga Game Scores | Inkdex', desc: 'This week\'s top scores in the Inkdex manga games: Higher or Lower, the daily Guess the Manga streak and the emoji puzzle streak.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Inkdex Weekly Leaderboard', url }] });
};
module.exports.LB_URL = LB_URL;
