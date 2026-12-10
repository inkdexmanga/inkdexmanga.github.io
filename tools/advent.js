// /advent/: Manga advent calendar. Door N opens on December N (visitor's local date); opened doors are saved.
// Each door is a themed pick or a small activity on Inkdex.
const DOORS = [
  ['❄️', 'A cozy winter read', 'Laid-Back Camp', 'Hot noodles, snowy campsites and Mount Fuji. The comfiest manga there is.'],
  ['🍳', 'Something delicious', 'Dungeon Meshi', 'Holiday cooking, but the turkey is a basilisk.'],
  ['🎯', 'Play today\'s puzzle', null, 'Open today\'s Guess the Manga and keep your streak alive.', 'daily/'],
  ['🌸', 'A story to make you cry', 'Your Lie in April', 'Bring tissues. Seriously.'],
  ['🗡️', 'An epic for long nights', 'Vinland Saga', 'Vikings, war and a long road toward peace. Perfect for long December nights.'],
  ['😂', 'Pure laughs', 'The Way of the Househusband', 'A terrifying ex-yakuza who just wants to bake the perfect holiday cookies.'],
  ['😀', 'Emoji challenge', null, 'Can you guess today\'s manga from emoji alone?', 'emoji/'],
  ['👻', 'A spooky one', 'Uzumaki', 'For people who prefer their holidays a little cursed.'],
  ['🏐', 'Feel the hype', 'Haikyu!!', 'The sports manga that makes everyone care about volleyball.'],
  ['🧙', 'Pure magic', 'Witch Hat Atelier', 'Some of the most beautiful art in manga, and magic you draw with ink.'],
  ['💕', 'A cute romance', 'Horimiya', 'Two classmates discover each other\'s secret sides. Sweet and funny.'],
  ['🎰', 'Let fate decide', null, 'Spin the manga roulette for a surprise pick.', 'roulette/'],
  ['🧠', 'A mind game', 'Death Note', 'The ultimate battle of wits, perfect for a weekend binge.'],
  ['🚀', 'Look to the stars', 'Space Brothers', 'Two brothers, one promise and a long road to the Moon.'],
  ['🏆', 'Make your tier list', null, 'Rank this year\'s reads and share your list.', 'tier-list/'],
  ['🐱', 'Something wholesome', 'Yotsuba&!', 'A five-year-old discovers the world. Instant happiness.'],
  ['🔥', 'Non-stop action', 'Demon Slayer', 'Breathing styles, demons and big emotions.'],
  ['🎁', 'Find a gift', null, 'Last-minute shopping? The gift finder picks in 30 seconds.', 'gift-finder/'],
  ['🕵️', 'A great mystery', 'The Apothecary Diaries', 'Poisons, palace secrets and the sharpest heroine around.'],
  ['🎸', 'Music to your eyes', 'Bocchi the Rock!', 'An extremely shy guitarist versus the stage.'],
  ['🌌', 'A journey to remember', "Frieren: Beyond Journey's End", 'A quiet, beautiful story about time and the people we meet.'],
  ['🦸', 'Find your hero type', null, 'Which manga hero are you? Take the quiz.', 'hero-quiz/'],
  ['🏴‍☠️', 'The great adventure', 'One Piece', 'If you\'ve been waiting for the right moment to start: this is it.'],
  ['📚', 'Plan next year', null, 'Set your 2027 reading challenge on My Inkdex.', 'me/'],
  ['🎄', 'Merry Christmas!', null, 'See your year in manga: your Manga Wrapped is ready.', 'wrapped/'],
];
module.exports = ({ OFF, page, esc, SITE }) => {
  const rel = '../', url = SITE + 'advent/';
  const BY = Object.fromEntries(OFF.map(m => [m.title, m]));
  const data = DOORS.map(([e, h, t, txt, link], i) => { if (t && !BY[t]) throw new Error('advent: unknown ' + t); return { e, h, txt, link, s: t ? BY[t].slug : null, t }; });
  // Doors are laid out in a fixed shuffled order, like a real calendar.
  const order = [17, 4, 11, 22, 1, 8, 15, 24, 6, 13, 20, 2, 9, 18, 25, 5, 12, 21, 3, 10, 16, 23, 7, 14, 19];
  const body = `<style>
.ad2{max-width:820px;margin:0 auto}.ad2 .sub{opacity:.85}
.adg{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:16px 0;perspective:900px}
.addr{position:relative;aspect-ratio:1;border:0;padding:0;background:none;cursor:pointer;font:inherit}
.addr .f,.addr .b{position:absolute;inset:0;border:3px solid var(--edge);border-radius:12px;display:grid;place-items:center;backface-visibility:hidden;transition:transform .6s}
.addr .f{background:linear-gradient(145deg,#1f6b3a,#0f3d20);color:#fff;font:900 clamp(20px,5vw,34px) "Dela Gothic One","Arial Black",sans-serif;box-shadow:inset 0 0 0 4px rgba(255,255,255,.12)}
.addr:nth-child(3n) .f{background:linear-gradient(145deg,#b3261e,#6d140f)}.addr:nth-child(4n) .f{background:linear-gradient(145deg,#c58b00,#7a5600)}
.addr .b{transform:rotateY(180deg);background:var(--card);font-size:clamp(22px,6vw,40px)}
.addr.open .f{transform:rotateY(-180deg)}.addr.open .b{transform:none}
.addr.lock{cursor:not-allowed}.addr.lock .f::after{content:"🔒";position:absolute;bottom:4px;right:6px;font-size:14px}
.addr.today .f{outline:4px solid #f2a900;outline-offset:2px;animation:adp 1.6s infinite}@keyframes adp{50%{transform:scale(1.05)}}
.adbox{border:3px solid var(--edge);border-radius:18px;padding:16px;background:var(--card);box-shadow:5px 5px 0 var(--edge);display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center}.adbox[hidden]{display:none}.adbox img{width:100px;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:6px}.adbox h2{margin:0 0 4px}.adbox p{margin:6px 0}
.adbox .go{display:inline-block;font-weight:900;text-decoration:none;border:2px solid var(--edge);border-radius:10px;padding:8px 14px;background:var(--red);color:#fff}
.adst{font-weight:900;text-align:center}
@media(prefers-reduced-motion:reduce){.addr .f,.addr .b{transition:none}.addr.today .f{animation:none}}
</style>
<div class="ad2">
<p class="crumb"><a href="${rel}">Inkdex</a> / Advent calendar</p>
<h1 class="d">🎄 Manga advent <span>calendar</span></h1>
<p class="sub">A new door opens every day from December 1 to 25: a manga pick for the season or a little surprise. Come back daily!</p>
<p class="adst" id="adSt"></p>
<div class="adbox" id="adBox" hidden aria-live="polite"></div>
<div class="adg" id="adG"></div>
</div>
<script>(()=>{const D=${JSON.stringify(data)},O=${JSON.stringify(order)},$=s=>document.querySelector(s),K='inkdex.advent';const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let st={};try{st=JSON.parse(localStorage.getItem(K))||{}}catch(e){}const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),day=now.getDate();
// Unlocked: in December up to today; after Christmas until the end of January everything; otherwise nothing yet.
const max=mo===11?day:mo===0?25:0;const yrKey=mo===0?y-1:y;st[yrKey]=st[yrKey]||[];const opened=st[yrKey];
$('#adG').innerHTML=O.map(n=>{const d=D[n-1],un=n<=max,op=opened.includes(n);return'<button type="button" class="addr'+(op?' open':'')+(un?'':' lock')+(mo===11&&n===day&&!op?' today':'')+'" data-n="'+n+'" aria-label="Door '+n+(un?'':' (opens December '+n+')')+'"><span class="f">'+n+'</span><span class="b">'+d.e+'</span></button>'}).join('');
const status=()=>{$('#adSt').textContent=max?('🎁 '+opened.length+' of '+Math.min(max,25)+' doors opened'+(opened.length>=max&&max>=25?' · all done! Merry Christmas! 🎄':'')):'The calendar opens on December 1. See you then! 🎄'};status();
function show(n){const d=D[n-1],b=$('#adBox');b.hidden=false;const link=d.s?'../manga/'+d.s+'/':'../'+d.link;
 b.innerHTML=(d.s?'<a href="'+link+'"><img src="../covers/'+d.s+'.svg" alt="" width="100" height="150"></a>':'<div style="font-size:64px">'+d.e+'</div>')+'<div><span class="note">Day '+n+' · '+E(d.h)+'</span><h2 class="d">'+E(d.t||d.h)+'</h2><p>'+E(d.txt)+'</p><a class="go" href="'+link+'">'+(d.s?'Where to read →':'Let\\'s go →')+'</a></div>';
 b.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'})}
$('#adG').addEventListener('click',e=>{const el=e.target.closest('.addr');if(!el)return;const n=+el.dataset.n;if(n>max){el.animate&&el.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:280});$('#adSt').textContent='🔒 Door '+n+' opens on December '+n+'. No peeking!';return}
 if(!opened.includes(n)){opened.push(n);save();el.classList.add('open');el.classList.remove('today')}status();show(n)});
if(mo===11&&opened.includes(day))show(day)})()</script>`;
  return page({ title: 'Manga Advent Calendar 2026: A New Pick Every Day | Inkdex', desc: 'Open a door every day from December 1 to 25 for a manga pick for the season or a fun surprise. Free manga advent calendar.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Inkdex Manga Advent Calendar', url }] });
};
