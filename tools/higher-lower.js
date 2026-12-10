// Higher or Lower: endless streak game using release years and volume counts.
module.exports = ({ OFF, page, esc, SITE }) => {
  const rel = '../', url = SITE + 'higher-lower/';
  const D = OFF.map(m => ({ t: m.title, s: m.slug, y: m.year, v: m.status === 'Finished' ? m.vols || 0 : 0 }));
  const body = `<style>
.hl2{max-width:760px;margin:0 auto;text-align:center}.hl2 .sub{opacity:.85;margin-top:-6px}
.hlsc{display:flex;justify-content:center;gap:22px;font-weight:900;margin:10px 0}.hlsc b{font-size:28px;font-family:"Dela Gothic One","Arial Black",sans-serif;display:block}
.hlq{font-weight:900;font-size:clamp(18px,4.4vw,24px);margin:6px 0 14px;min-height:2.4em}
.hlrow{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center}
.hlc{border:3px solid var(--edge,#111);border-radius:16px;padding:12px;background:var(--card,#fff);box-shadow:5px 5px 0 var(--edge,#111)}
.hlc img{width:100%;height:auto;max-width:170px;aspect-ratio:2/3;border:3px solid #111;border-radius:6px;display:block;margin:0 auto 8px}
.hlc b{display:block;line-height:1.2;min-height:2.4em}.hlv{font-size:clamp(26px,6vw,36px);font-weight:900;font-family:"Dela Gothic One","Arial Black",sans-serif;margin:4px 0}.hlv small{display:block;font:700 13px system-ui,sans-serif;opacity:.7}
.hlvs{font-weight:900;font-size:22px;background:#111;color:#fff;border-radius:50%;width:48px;height:48px;display:grid;place-items:center}
.hlbtns{display:grid;gap:8px;margin-top:6px}.hlbtns button,.hlend button,.hlend a{font:inherit;font-weight:900;font-size:16px;border:3px solid var(--edge,#111);border-radius:12px;padding:11px 10px;cursor:pointer;color:#fff;text-decoration:none}
.hlup{background:#1f8a4c}.hldn{background:var(--red,#d93216)}
.hlc.ok{animation:hlok .5s}.hlc.no{animation:hlno .45s}@keyframes hlok{50%{transform:scale(1.05);box-shadow:0 0 0 6px #2bb24c}}@keyframes hlno{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.hlend{border:3px solid var(--edge,#111);border-radius:18px;padding:18px;margin-top:16px;background:var(--card,#fff)}.hlend[hidden]{display:none}.hlend .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}.hlend .alt{background:var(--bg,#fff);color:inherit}
@media(max-width:520px){.hlrow{gap:6px}.hlc{padding:8px}.hlvs{width:36px;height:36px;font-size:16px}}
@media(prefers-reduced-motion:reduce){.hlc.ok,.hlc.no{animation:none}}
</style>
<div class="hl2">
<p class="crumb" style="text-align:left"><a href="${rel}">Inkdex</a> / Higher or Lower</p>
<h1 class="d">Higher or <span>Lower</span></h1>
<p class="sub">Which manga is older? Which has more volumes? Keep your streak going as long as you can.</p>
<div class="hlsc"><div><b id="hlS">0</b>Score</div><div><b id="hlB">0</b>Best</div></div>
<p class="hlq" id="hlQ"></p>
<div class="hlrow"><div class="hlc" id="hlA"></div><div class="hlvs">VS</div><div class="hlc" id="hlBx"></div></div>
<div class="hlend" id="hlEnd" hidden></div>
</div>
<script>(()=>{
const D=${JSON.stringify(D)},$=s=>document.querySelector(s),K='inkdex.hl';
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let st={};try{st=JSON.parse(localStorage.getItem(K))||{}}catch(e){}$('#hlB').textContent=st.best||0;
let a,b,mode,score=0,busy=false;
const pick=(not,f)=>{for(let k=0;k<200;k++){const x=D[Math.floor(Math.random()*D.length)];if(x!==not&&f(x))return x}return null};
const MODES={y:{q:(a,b)=>'Did <b>'+E(b.t)+'</b> come out <u>before</u> or <u>after</u> '+E(a.t)+'?',val:x=>x.y,lab:'first published',up:'After ⬆️',dn:'Before ⬇️',ok:x=>!!x.y},
  v:{q:(a,b)=>'Does <b>'+E(b.t)+'</b> have <u>more</u> or <u>fewer</u> volumes than '+E(a.t)+'?',val:x=>x.v,lab:'volumes',up:'More ⬆️',dn:'Fewer ⬇️',ok:x=>x.v>0}};
function next(first){mode=Math.random()<.5?'y':'v';const M=MODES[mode];if(first||!M.ok(a))a=pick(null,M.ok);b=pick(a,x=>M.ok(x)&&M.val(x)!==M.val(a));if(!b){mode=mode==='y'?'v':'y';return next(true)}draw(false)}
const card=(x,show)=>{const M=MODES[mode];return'<img src="../covers/'+x.s+'.svg" alt="" width="170" height="255"><b>'+E(x.t)+'</b><div class="hlv">'+(show?M.val(x):'?')+'<small>'+M.lab+'</small></div>'};
function draw(reveal){const M=MODES[mode];$('#hlQ').innerHTML=M.q(a,b);$('#hlA').innerHTML=card(a,true);$('#hlBx').innerHTML=card(b,reveal)+(reveal?'':'<div class="hlbtns"><button type="button" class="hlup" data-g="1">'+M.up+'</button><button type="button" class="hldn" data-g="-1">'+M.dn+'</button></div>');$('#hlS').textContent=score}
$('#hlBx').addEventListener('click',e=>{const g=e.target.closest('[data-g]');if(!g||busy)return;busy=true;const M=MODES[mode],right=Math.sign(M.val(b)-M.val(a))===+g.dataset.g;draw(true);const box=$('#hlBx');box.classList.add(right?'ok':'no');
  setTimeout(()=>{box.classList.remove('ok','no');busy=false;if(right){score++;a=b;next(false)}else over()},right?800:700)});
function over(){const best=Math.max(st.best||0,score);st={best,played:(st.played||0)+1};try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}$('#hlB').textContent=best;
  const end=$('#hlEnd');end.hidden=false;end.innerHTML='<h2 class="d" style="margin:0">'+(score>=10?'🔥 Legendary!':score>=5?'Nice run!':'Game over')+'</h2><p style="font-size:20px;margin:6px 0">You scored <b>'+score+'</b>'+(score>=best&&score>0?' · new best! 🏆':'')+'</p><div class="row"><button type="button" class="hlup" id="hlAgain">Play again</button><button type="button" class="alt" id="hlShare">📤 Share score</button><a class="alt" href="../daily/">🎯 Daily game</a>'+(score>0?'<a class="alt" target="_blank" rel="noopener" href="'+'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new?title='+encodeURIComponent('[Score] hl '+score)+'&body='+encodeURIComponent('Posting my score to the Inkdex weekly leaderboard. Just press "Create" and the bot adds it in about a minute. Your GitHub username is shown on the board.')+'">🏆 Post to leaderboard</a>':'')+'</div>';
  $('#hlQ').textContent='The answer: '+b.t+' ('+MODES[mode].val(b)+' '+MODES[mode].lab+')';$('#hlBx').querySelector('.hlbtns')?.remove()}
$('#hlEnd').addEventListener('click',async e=>{if(e.target.id==='hlAgain'){score=0;$('#hlEnd').hidden=true;next(true)}if(e.target.id==='hlShare'){const txt='I scored '+score+' in a row on Inkdex Higher or Lower ⬆️⬇️ Can you beat me? '+location.origin+location.pathname;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({text:txt});else{await navigator.clipboard.writeText(txt);e.target.textContent='✅ Copied!'}}catch(err){}}});
next(true);
})()</script>`;
  return page({ title: 'Manga Higher or Lower Game: Which Is Older? Which Is Longer? | Inkdex', desc: `Free endless manga game with ${OFF.length} series. Guess which manga came out first or has more volumes and build the longest streak.`, url, rel, body, jsonld: [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Manga Higher or Lower', url, applicationCategory: 'GameApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] });
};
