// /play/: one hub for every game and tool, plus the "Explore Inkdex" tiles on the home page.
const GROUPS = [
  ['🗓️ Daily and monthly', [
    ['daily/', '🎯', 'Guess the Manga', 'A new mystery manga every day. 6 tries.', '#d93216'],
    ['emoji/', '😀', 'Emoji puzzle', 'Guess the manga from emoji alone.', '#a35f00'],
    ['advent/', '🎄', 'Advent calendar', 'Open a door every day until Christmas.', '#1a7a42'],
    ['bingo/', '🎲', 'Manga bingo', 'A new reading challenge card each month.', '#8b2bd9'],
    ['vote/', '🗳️', 'Manga of the Month', 'Vote for this month\'s best manga.', '#2b5fd9'] ]],
  ['🎮 Games and quizzes', [
    ['higher-lower/', '⬆️', 'Higher or Lower', 'Which is older? Which is longer? Keep the streak.', '#b0256a'],
    ['roulette/', '🎰', 'Manga roulette', 'Spin and let fate pick your next read.', '#c2410c'],
    ['hero-quiz/', '🦸', 'Which hero are you?', '8 questions, 8 hero types.', '#d93216'],
    ['taste-quiz/', '🧭', 'This or That', 'Build your taste profile in 10 picks.', '#17807f'],
    ['leaderboard/', '🏆', 'Weekly leaderboard', 'The top players this week.', '#111'] ]],
  ['⭐ Your manga life', [
    ['me/', '⭐', 'My Inkdex', 'Your shelf, badges, goal and taste-match links.', '#a35f00'],
    ['wrapped/', '🎉', 'Manga Wrapped', 'Your year in manga, ready to share.', '#8b2bd9'],
    ['tier-list/', '📊', 'Tier list maker', 'Rank your favorites and share the image.', '#2b5fd9'],
    ['studio/', '🎨', 'Make a comic', 'Draw your own manga right in the browser.', '#b0256a'],
    ['my-data/', '💾', 'Save my data', 'Back up your list or move it to a new device.', '#555'] ]],
  ['📖 Find and buy', [
    ['gift-finder/', '🎁', 'Gift finder', 'The perfect manga gift in 30 seconds.', '#d93216'],
    ['releases/', '📅', 'Release calendar', 'Upcoming volumes and box sets.', '#1a7a42'],
    ['reading-order/', '📚', 'Reading orders', 'One Piece, JoJo, Attack on Titan and 32 more.', '#c2410c'],
    ['vs/', '⚔️', 'Manga vs manga', 'Naruto vs Bleach, JJK vs Chainsaw Man and more.', '#b0256a'],
    ['anime-to-manga/', '📺', 'Anime to manga', 'Where the anime ends and what chapter to start.', '#2b5fd9'],
    ['how-long-to-read/', '⌛', 'How long to read', 'Reading time for every series.', '#17807f'],
    ['news/', '📰', 'Manga news', 'Endings, announcements and more, with sources.', '#111'] ]],
];
const HOME = ['daily/', 'advent/', 'roulette/', 'higher-lower/', 'taste-quiz/', 'gift-finder/', 'me/', 'bingo/'];
const ALL = GROUPS.flatMap(g => g[1]);
const css = `.pl{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;list-style:none;padding:0;margin:10px 0 22px}
.pl a{display:flex;flex-direction:column;gap:4px;height:100%;text-decoration:none;color:#fff;border:3px solid var(--edge,#111);border-radius:16px;padding:14px;box-shadow:4px 4px 0 var(--edge,#111);transition:transform .15s}
.pl a:hover,.pl a:focus-visible{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--edge,#111)}.pl .e{font-size:30px;line-height:1}.pl b{font:18px/1.2 "Dela Gothic One","Arial Black",sans-serif}.pl small{font-size:13px;opacity:.95;line-height:1.35}
@media(max-width:520px){.pl{grid-template-columns:1fr 1fr;gap:8px}.pl a{padding:10px}.pl b{font-size:15px}.pl small{display:none}}
@media(prefers-reduced-motion:reduce){.pl a{transition:none}}`;
const tile = (rel, [u, e, n, d, c]) => `<li><a href="${rel}${u}" style="background:${c}"><span class="e" aria-hidden="true">${e}</span><b>${n}</b><small>${d}</small></a></li>`;
module.exports = ({ page, SITE }) => {
  const rel = '../', url = SITE + 'play/';
  const body = `<style>${css}</style><p class="crumb"><a href="${rel}">Inkdex</a> / Play</p>
<h1 class="d">Everything on <span>Inkdex</span></h1>
<p class="lede">Daily games, quizzes, your shelf and handy guides, all free and no account needed.</p>
${GROUPS.map(([h, items]) => `<h2 class="d">${h}</h2><ul class="pl">${items.map(i => tile(rel, i)).join('')}</ul>`).join('')}`;
  return page({ title: 'Play on Inkdex: Manga Games, Quizzes and Tools | Inkdex', desc: 'Every free Inkdex manga game and tool in one place: daily Guess the Manga, emoji puzzle, advent calendar, bingo, Higher or Lower, roulette, quizzes, tier lists and more.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Play on Inkdex', url }] });
};
module.exports.homeBlock = () => `<!--explore--><style>${css}.exh{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap}.exh a{font-weight:900}</style><section aria-label="Explore Inkdex" class="explore"><div class="exh"><div><h2 class="d">Explore Inkdex</h2><p>Free games, quizzes and tools for manga fans</p></div><a href="play/">See everything →</a></div><ul class="pl">${HOME.map(u => tile('', ALL.find(x => x[0] === u))).join('')}</ul></section><!--/explore-->`;
