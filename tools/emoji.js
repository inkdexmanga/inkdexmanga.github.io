// Emoji mode: guess the manga from emoji. One puzzle a day plus endless practice.
// Clues go from vague to obvious; every wrong guess shows one more emoji.
const CLUES = {
  'One Piece': '🏴‍☠️🌊👒🍖🗺️', 'Frieren': '🧝‍♀️⏳🪄🌸⚰️', 'Berserk': '⚔️🌑🩸🦅🐺', 'Attack on Titan': '🧱👣😱🗡️🏃',
  'Chainsaw Man': '🪚🐶😈🍞🩸', 'Fullmetal Alchemist': '⚗️🦾🛡️👦👦', 'Jujutsu Kaisen': '👁️👹🫴🤞🏫', 'Spy x Family': '🕵️🔪👧🥜🐕',
  'Monster': '🏥🔪👨‍⚕️🇩🇪🧒', 'Demon Slayer': '🗡️👹🌊🎋👧', 'Death Note': '📓🍎💀✍️🕵️', 'Dandadan': '👽👻🏍️👵🥚',
  'Slam Dunk': '🏀🦰💪🏫🏆', 'Vinland Saga': '🪓⛵🌾👑🗡️', 'Haikyu!!': '🏐🦅🐦‍⬛🏫🙌', 'Naruto': '🍥🦊🍜🥷🍃',
  'Dungeon Meshi': '🍳🐉🍄🗡️🧝', 'Akira': '🏍️🔴💥🧠🏙️', 'Kaguya-sama': '❤️♟️🏫🧠😳', 'Hunter x Hunter': '🎣🃏🐜🧪🏝️',
  'Blue Lock': '⚽🔒🥅😤🇯🇵', 'Fruits Basket': '🍙🐭🐱🍓🎎', 'Mob Psycho 100': '🧠💯🥦💥📈', 'Solo Leveling': '⬆️🌑🚪⚔️👤',
  'Uzumaki': '🌀😨🐌🏘️👁️', 'Kingdom': '🐎⚔️👑🏯🇨🇳', 'Yotsuba': '🟢👧☀️🐮🏡', 'Tokyo Ghoul': '☕👁️🩸🎭🦂',
  'My Hero Academia': '🦸💥🥦🏫✊', 'Dragon Ball': '🐉🟠⭐🐒💥', 'One-Punch Man': '👊🥚🦸‍♂️💥😐', 'Bleach': '🍊⚔️💀👘🌙',
  'Dr. Stone': '🗿🧪🔬🌋🧠', 'The Promised Neverland': '🏠👧🧒🚪👹', 'Assassination Classroom': '🐙🔫🏫🌙🍊', 'Kaiju No. 8': '🦖8️⃣🧹💥🎖️',
  'Oshi no Ko': '⭐👁️🎤🍼🎭', 'Your Lie in April': '🎹🎻🌸🍂😢', 'A Silent Voice': '🤟👂🌉🧒😔', 'Made in Abyss': '🕳️👧🤖🐰⬇️',
  'Witch Hat Atelier': '🧙‍♀️🖋️🎩✨📖', 'Golden Kamuy': '🐻🪙🔫❄️🏔️', 'JoJo': '🧍✨💪🌟🧬', 'Hajime no Ippo': '🥊🐟🏋️🥇😤',
  'Initial D': '🚗💨🏔️🍢🌙', 'My Dress-Up Darling': '🧵👗📸🎎😳', 'Bocchi the Rock!': '🎸😰🎤🍳🧊', 'Sakamoto Days': '🔫🏪👨‍🦲💪👶',
  'Fairy Tail': '🧚🔥🐉🍻🛡️', 'Sailor Moon': '🌙👧💖🐈‍⬛⭐', 'Parasyte': '🖐️👽🧠🩸🥩', 'Detective Conan': '🔍👓🎀💊👦',
  'Doraemon': '🐱🔔🚪🍩🤖', 'Yu-Gi-Oh!': '🃏🔺👁️🐉🎲', 'Food Wars!': '🍳🔥🏫🍽️😳',
  'Beastars': '🐺🐰🎭🏫🌙', 'Look Back': '✏️🖼️🪟👭🌸', 'Alice in Borderland': '🃏🗼🏙️⏱️😱', 'Cells at Work!': '🩸🦠🧑‍🚒💉🏥',
  'Black Butler': '🫖🖤😈🎩🦢', 'The Apothecary Diaries': '💊🏯☕🧪👘', 'Laid-Back Camp': '🏕️🔥🗻🍜🧣', 'That Time I Got Reincarnated as a Slime': '💧👑🐉🏘️⚔️',
  'Zom 100': '🧟📝🏄🍺🎉', 'Kakegurui': '🎲💸🏫😈♠️', 'Space Brothers': '🚀👨‍🚀👨‍🚀🌕🐶', 'The Way of the Househusband': '🧹🍳😎🛒🐉',
  'Hellsing': '🧛🔫🇬🇧✝️🩸', 'Gintama': '🍓🥛🗡️👽😂', 'Ranma ½': '💧👦👧🐼🥋',
  'Inuyasha': '🐕💎🏹⛩️👘', 'Rurouni Kenshin': '⚔️❌😊🏯🍶', 'Cardcaptor Sakura': '🃏🌸🪄🧸🌟', 'Erased': '⏪🔪❄️🧒👀',
  'Chihayafuru': '🃏🌸🎌🏆👆', 'Blue Giant': '🎷🌊🎶🗽🔥', 'Hinamatsuri': '🏺👧💥🍣😐', 'Ao Ashi': '⚽👣🌲📐🏟️',
  'Real': '🦽🏀💪🛣️🔥', 'Kaiji': '🎲😰💴⛓️🪨', 'Barakamon': '🖌️🏝️👧📜🌊', 'Silver Spoon': '🐷🚜🥄🏫🥚',
  'Mushishi': '🐛🌿🚬🍃🏞️', 'Blue Period': '🎨🖌️🌃🏫💙', 'Gachiakuta': '🗑️🧤⬇️🏙️💥', 'Kagurabachi': '🗡️🐟🐱🔥💀',
  'Black Clover': '🍀📕🗡️🧙😤', 'Fire Force': '🔥🚒😈👟⛪', 'Soul Eater': '💀🌙⚔️🎃🏫', 'Tokyo Revengers': '⏪🏍️👊🌆🧑',
  'Wind Breaker': '🏫👊🍜🏘️🌀', 'Skip and Loafer': '🚃🏫🌸🙋‍♀️🗼', 'Shangri-La Frontier': '🎮🐦🗡️🌐🏆', 'Lookism': '🪞👦👦🏫👊',
  'Captain Tsubasa': '⚽🦅🇯🇵🌍🏆', 'Pluto': '🤖🔍💧🕊️🇩🇪', 'Neon Genesis Evangelion': '🤖👦✝️🩸📞', 'Nausicaä of the Valley of the Wind': '🪁🍄🐛🌬️👸',
  'Ghost in the Shell': '🧠🤖🕶️🌆🔫', 'Fist of the North Star': '👊💥🌋⭐7️⃣', 'Bakuman': '✏️📖🧑‍🤝‍🧑🏆📮', 'Lone Wolf and Cub': '🐺👶🗡️🛒🌧️',
};
module.exports = ({ OFF, page, esc, SITE }) => {
  const rel = '../', url = SITE + 'emoji/';
  const P = [];
  for (const [k, e] of Object.entries(CLUES)) {
    if (!e) continue;
    const m = OFF.find(x => x.title === k) || OFF.find(x => x.title.startsWith(k));
    if (!m) throw new Error('emoji: no series for ' + k);
    P.push({ t: m.title, s: m.slug, e: [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(e)].map(x => x.segment) });
  }
  const NAMES = OFF.map(m => m.title);
  // base64 so the answers are not plain text in the page source
  const DATA = Buffer.from(JSON.stringify(P)).toString('base64');
  const body = `<style>
.em{max-width:620px;margin:0 auto;text-align:center}.em .sub{opacity:.85;margin-top:-6px}
.emb{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:18px 0;min-height:84px}
.emb span{font-size:clamp(38px,11vw,58px);width:1.5em;height:1.5em;display:grid;place-items:center;border:3px solid var(--edge,#111);border-radius:14px;background:var(--card,#fff);box-shadow:4px 4px 0 var(--edge,#111)}
.emb span.new{animation:empop .45s cubic-bezier(.3,1.6,.5,1)}.emb span.lock{background:#5f5f5f;color:#fff;font:900 22px system-ui,sans-serif}
@keyframes empop{0%{transform:scale(0) rotate(-20deg)}100%{transform:none}}
.emf{display:flex;gap:8px;position:relative}.emf input{flex:1;font:inherit;font-size:16px;padding:12px;border:3px solid var(--edge,#111);border-radius:12px;background:var(--card,#fff);color:inherit}
.emf button,.emend button,.emend a,.emtabs button{font:inherit;font-weight:900;border:3px solid var(--edge,#111);border-radius:12px;padding:10px 14px;cursor:pointer;background:var(--red,#d93216);color:#fff;text-decoration:none}
.emsug{position:absolute;left:0;right:90px;top:100%;z-index:5;background:var(--card,#fff);border:3px solid var(--edge,#111);border-radius:12px;text-align:left;max-height:240px;overflow:auto;margin-top:4px}.emsug[hidden]{display:none}
.emsug button{display:block;width:100%;text-align:left;font:inherit;padding:9px 12px;border:0;background:none;color:inherit;cursor:pointer}.emsug button:hover,.emsug button:focus{background:rgba(217,50,22,.14)}
.emg{list-style:none;padding:0;margin:12px 0;display:grid;gap:6px}.emg li{border:2px solid var(--edge,#111);border-radius:10px;padding:8px;font-weight:700}.emg li.no{background:rgba(217,50,22,.12)}.emg li.ok{background:#2bb24c;color:#fff}
.emend{border:3px solid var(--edge,#111);border-radius:18px;padding:18px;margin-top:14px;background:var(--card,#fff)}.emend[hidden]{display:none}.emend img{width:120px;height:auto;aspect-ratio:2/3;border:3px solid #111;border-radius:6px}
.emend .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}.emend .alt{background:var(--bg,#fff);color:inherit}
.emtabs{display:flex;gap:8px;justify-content:center;margin:10px 0}.emtabs button{background:var(--bg,#fff);color:inherit;padding:7px 12px}.emtabs button[aria-pressed=true]{background:#111;color:#fff}
.emst{display:flex;justify-content:center;gap:18px;font-weight:900;margin-top:8px}.emst b{display:block;font-size:24px}
@media(prefers-reduced-motion:reduce){.emb span.new{animation:none}}
</style>
<div class="em">
<p class="crumb" style="text-align:left"><a href="${rel}">Inkdex</a> / <a href="${rel}daily/">Daily</a> / Emoji</p>
<h1 class="d">Guess the manga <span>in emoji</span></h1>
<p class="sub">A new emoji puzzle every day. You start with 2 emoji; each wrong guess shows one more. 5 guesses.</p>
<div class="emtabs"><button type="button" id="emDay" aria-pressed="true">Today's puzzle</button><button type="button" id="emPr" aria-pressed="false">Practice</button></div>
<p id="emNo" style="font-weight:900;margin:0"></p>
<div class="emb" id="emB" aria-live="polite"></div>
<div class="emf"><label for="emIn" class="sr" style="position:absolute;left:-9999px">Your guess</label><input id="emIn" autocomplete="off" placeholder="Type a manga title..."><button type="button" id="emGo">Guess</button><div class="emsug" id="emSug" hidden></div></div>
<ul class="emg" id="emG"></ul>
<div class="emend" id="emEnd" hidden></div>
<div class="emst"><div><b id="emP">0</b>Played</div><div><b id="emW">0</b>Won</div><div><b id="emS">0</b>🔥 Streak</div></div>
<p style="margin-top:18px"><a href="${rel}daily/">🎯 Play the cover-clue daily game too</a> · <a href="${rel}higher-lower/">⬆️ Higher or Lower</a></p>
</div>
<script>(()=>{
const P=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('${DATA}'),c=>c.charCodeAt(0)))),NAMES=${JSON.stringify(NAMES)};
const $=s=>document.querySelector(s),K='inkdex.emoji',MAX=5,START=Date.UTC(2026,11,1);
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/g,'');
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const order=P.map((_,i)=>i),r=rng(20261201);for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
const dayNo=Math.max(0,Math.floor((Date.now()-START)/864e5));
let st={};try{st=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
st.days=st.days||{};const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
let practice=false,cur,guesses,done;
function load(){if(practice){cur=P[Math.floor(Math.random()*P.length)];guesses=[];done=false}else{cur=P[order[dayNo%order.length]];const d=st.days[dayNo]||{g:[]};guesses=d.g;done=!!d.done}
  $('#emNo').textContent=practice?'Practice puzzle':'Puzzle #'+(dayNo+1);draw(true)}
function shown(){return Math.min(cur.e.length,2+guesses.length)}
let lastShown=0;
function draw(fresh){const n=done?cur.e.length:shown();$('#emB').innerHTML=cur.e.map((e,i)=>i<n?'<span'+(!fresh&&i>=lastShown?' class="new"':'')+'>'+e+'</span>':'<span class="lock" aria-label="hidden">?</span>').join('');lastShown=n;
  $('#emG').innerHTML=guesses.map(g=>'<li class="'+(norm(g)===norm(cur.t)?'ok':'no')+'">'+(norm(g)===norm(cur.t)?'✅ ':'❌ ')+E(g)+'</li>').join('');
  $('#emIn').disabled=$('#emGo').disabled=done;const won=guesses.some(g=>norm(g)===norm(cur.t));
  $('#emP').textContent=st.played||0;$('#emW').textContent=st.won||0;$('#emS').textContent=st.streak||0;
  if(!done){$('#emEnd').hidden=true;return}
  const grid=cur.e.slice(0,2+Math.min(guesses.length,MAX)).map((_,i)=>i<2?'⬛':(guesses[i-2]&&norm(guesses[i-2])===norm(cur.t)?'🟩':'🟥')).join('');
  $('#emEnd').hidden=false;$('#emEnd').innerHTML='<h2 class="d" style="margin:0 0 8px">'+(won?'You got it in '+guesses.length+'! 🎉':'It was...')+'</h2><img src="../covers/'+cur.s+'.svg" alt="" width="120" height="180"><p style="font-weight:900;font-size:18px;margin:8px 0">'+E(cur.t)+' '+cur.e.join('')+'</p><div class="row"><a href="../manga/'+cur.s+'/">Read about it</a>'+(practice?'<button type="button" id="emNext">Next puzzle</button>':'<button type="button" id="emShare">Share</button>'+(won&&st.streak?'<a class="alt" target="_blank" rel="noopener" href="'+'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new?title='+encodeURIComponent('[Score] emoji '+st.streak)+'&body='+encodeURIComponent('Posting my score to the Inkdex weekly leaderboard. Just press "Create" and the bot adds it in about a minute. Your GitHub username is shown on the board.')+'">🏆 Post streak</a>':'')+'<button type="button" class="alt" id="emMore">Practice</button>')+'</div>'+(practice?'':'<p style="opacity:.8;margin-bottom:0">New puzzle at midnight UTC.</p>');
  const sh=$('#emShare');if(sh)sh.onclick=async()=>{const txt='Inkdex Emoji #'+(dayNo+1)+' '+(won?guesses.length:'X')+'/'+MAX+'\\n'+cur.e.slice(0,2).join('')+' '+guesses.map(g=>norm(g)===norm(cur.t)?'🟩':'🟥').join('')+'\\n${url}';try{if(navigator.share){await navigator.share({text:txt});return}}catch(e){return}try{await navigator.clipboard.writeText(txt);sh.textContent='Copied!'}catch(e){prompt('Copy this:',txt)}};
  const nx=$('#emNext');if(nx)nx.onclick=()=>{load();$('#emIn').focus()};const mo=$('#emMore');if(mo)mo.onclick=()=>setMode(true)}
function guess(v){v=v.trim();if(!v||done)return;const hit=NAMES.find(n=>norm(n)===norm(v));if(!hit){$('#emIn').setCustomValidity('Pick a title from the list');$('#emIn').reportValidity();setTimeout(()=>$('#emIn').setCustomValidity(''),1500);return}
  if(guesses.some(g=>norm(g)===norm(hit)))return;guesses.push(hit);$('#emIn').value='';$('#emSug').hidden=true;
  const won=norm(hit)===norm(cur.t);if(won||guesses.length>=MAX){done=true;if(!practice){st.played=(st.played||0)+1;if(won){st.won=(st.won||0)+1;st.streak=(st.last===dayNo-1?(st.streak||0):0)+1;st.best=Math.max(st.best||0,st.streak)}else st.streak=0;st.last=dayNo}}
  if(!practice){st.days[dayNo]={g:guesses,done};save()}draw(false)}
function setMode(p){practice=p;$('#emDay').setAttribute('aria-pressed',!p);$('#emPr').setAttribute('aria-pressed',p);load()}
$('#emDay').onclick=()=>setMode(false);$('#emPr').onclick=()=>setMode(true);
$('#emGo').onclick=()=>guess($('#emIn').value);
$('#emIn').addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('#emSug button');guess(f&&!NAMES.some(n=>norm(n)===norm($('#emIn').value))?f.dataset.t:$('#emIn').value)}});
$('#emIn').addEventListener('input',()=>{const q=norm($('#emIn').value);if(!q){$('#emSug').hidden=true;return}const m=NAMES.filter(n=>norm(n).includes(q)&&!guesses.includes(n)).slice(0,8);$('#emSug').innerHTML=m.map(n=>'<button type="button" data-t="'+E(n)+'">'+E(n)+'</button>').join('');$('#emSug').hidden=!m.length});
$('#emSug').addEventListener('click',e=>{const b=e.target.closest('button');if(b)guess(b.dataset.t)});
load()})()</script>`;
  return page({
    title: 'Guess the Manga in Emoji: Daily Emoji Puzzle | Inkdex', desc: 'A free daily emoji puzzle: guess the manga from emoji clues. Each wrong guess reveals one more emoji. Share your score with friends.',
    url, rel, body,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Emoji Manga Puzzle', url, applicationCategory: 'GameApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }],
  });
};
