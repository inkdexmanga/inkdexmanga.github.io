// /roulette/: spin a reel of covers to land on a random manga, with optional filters.
module.exports = ({ OFF, page, esc, SITE, GENRES, NO_ANIME }) => {
  const rel = '../', url = SITE + 'roulette/';
  const D = OFF.map(m => ({ t: m.title, s: m.slug, g: m.genres.map(x => x === 'Slice of Life' ? 'Slice of life' : x), st: m.status, v: m.vols || 0, y: m.year, an: !NO_ANIME.has(m.title), b: m.blurb }));
  const body = `<style>
.ro{max-width:720px;margin:0 auto;text-align:center}.ro .sub{opacity:.85}
.rof{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}.rof select,.rof label{font:inherit;font-weight:700;border:2px solid var(--edge);border-radius:999px;padding:7px 12px;background:var(--card);color:inherit}.rof label{display:flex;gap:6px;align-items:center;cursor:pointer}
.rowin{position:relative;height:300px;overflow:hidden;border:4px solid var(--edge);border-radius:20px;background:repeating-linear-gradient(90deg,#111 0 2px,#1c1c1c 2px 40px);margin:14px 0;box-shadow:6px 6px 0 var(--edge)}
.rowin::before,.rowin::after{content:"";position:absolute;top:0;bottom:0;width:18%;z-index:2;pointer-events:none}.rowin::before{left:0;background:linear-gradient(90deg,#111,transparent)}.rowin::after{right:0;background:linear-gradient(-90deg,#111,transparent)}
.ropin{position:absolute;left:50%;top:-2px;transform:translateX(-50%);z-index:3;width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:24px solid #f2a900}
.ropin.b{top:auto;bottom:-2px;border-top:0;border-bottom:24px solid #f2a900}
.roreel{position:absolute;top:30px;left:0;display:flex;gap:16px;will-change:transform}.roreel img{width:160px;height:240px;border:3px solid #fff;border-radius:8px;flex:none;display:block}
.rogo{font:900 22px "Dela Gothic One","Arial Black",sans-serif;border:4px solid var(--edge);border-radius:18px;padding:14px 36px;background:var(--red);color:#fff;cursor:pointer;box-shadow:5px 5px 0 var(--edge)}.rogo:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--edge)}.rogo:disabled{opacity:.6;cursor:wait}
.rores{border:3px solid var(--edge);border-radius:18px;padding:16px;margin-top:16px;background:var(--card);text-align:left;display:grid;grid-template-columns:110px minmax(0,1fr);gap:14px}.rores[hidden]{display:none}.rores img{width:110px;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:6px}.rores h2{margin:0 0 4px}.rores p{margin:6px 0}
.rob{display:flex;gap:8px;flex-wrap:wrap}.rob a,.rob button{font:inherit;font-weight:900;font-size:14px;border:2px solid var(--edge);border-radius:10px;padding:8px 12px;text-decoration:none;background:var(--bg);color:inherit;cursor:pointer}.rob .p{background:var(--red);color:#fff}
@media(max-width:520px){.rowin{height:220px}.roreel{top:22px}.roreel img{width:116px;height:174px}}
</style>
<div class="ro">
<p class="crumb" style="text-align:left"><a href="${rel}">Inkdex</a> / Manga roulette</p>
<h1 class="d">Manga <span>roulette</span></h1>
<p class="sub">Can't decide what to read? Set a filter if you want, hit spin, and let fate pick.</p>
<div class="rof"><select id="roG" aria-label="Genre"><option value="">Any genre</option>${GENRES.map(g => `<option>${esc(g)}</option>`).join('')}</select>
<select id="roL" aria-label="Length"><option value="">Any length</option><option value="s">Short (≤15 vols)</option><option value="l">Long (30+ vols)</option></select>
<label><input type="checkbox" id="roF"> Finished only</label><label><input type="checkbox" id="roA"> Has an anime</label></div>
<div class="rowin" aria-hidden="true"><div class="ropin"></div><div class="ropin b"></div><div class="roreel" id="roR"></div></div>
<button type="button" class="rogo" id="roGo">🎰 SPIN</button>
<p id="roN" class="note" aria-live="polite"></p>
<div class="rores" id="roRes" hidden aria-live="polite"></div>
</div>
<script>(()=>{const D=${JSON.stringify(D)},$=s=>document.querySelector(s);const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pool=()=>{const g=$('#roG').value,l=$('#roL').value,f=$('#roF').checked,a=$('#roA').checked;return D.filter(m=>(!g||m.g.includes(g))&&(!l||(l==='s'?m.v&&m.v<=15:m.v>=30))&&(!f||m.st==='Finished')&&(!a||m.an))};
const upd=()=>{const n=pool().length;$('#roN').textContent=n+' manga in the wheel';$('#roGo').disabled=!n};['roG','roL','roF','roA'].forEach(i=>$('#'+i).addEventListener('change',upd));upd();
let last=null;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fill=(items)=>{$('#roR').innerHTML=items.map(m=>'<img src="../covers/'+m.s+'.svg" alt="" width="160" height="240">').join('')};
fill(D.slice(0,12).sort(()=>Math.random()-.5));
function spin(){const P=pool();if(!P.length)return;let win;do{win=P[Math.floor(Math.random()*P.length)]}while(P.length>1&&win===last);last=win;
 const N=40,items=Array.from({length:N},()=>P[Math.floor(Math.random()*P.length)]);items[N-4]=win;fill(items);
 const img=$('#roR img'),w=img.getBoundingClientRect().width+16,box=$('.rowin').getBoundingClientRect().width,target=(N-4)*w-(box/2-w/2+8)+(Math.random()*30-15);
 const R=$('#roR');R.style.transition='none';R.style.transform='translateX(0)';R.offsetWidth;$('#roGo').disabled=true;$('#roRes').hidden=true;
 const dur=reduce?0:4200;R.style.transition=dur?'transform '+dur+'ms cubic-bezier(.12,.75,.18,1)':'none';R.style.transform='translateX(-'+target+'px)';
 setTimeout(()=>{$('#roGo').disabled=false;$('#roGo').textContent='🎰 SPIN AGAIN';show(win)},dur+80)}
function show(m){const r=$('#roRes');r.hidden=false;r.innerHTML='<a href="../manga/'+m.s+'/"><img src="../covers/'+m.s+'.svg" alt="" width="110" height="165"></a><div><span class="note">🎉 Fate picked:</span><h2 class="d">'+E(m.t)+'</h2><p class="note">'+E([m.g.slice(0,3).join(' · '),m.st==='Finished'?'Complete'+(m.v?' in '+m.v+' vols':''):'Ongoing'].join(' · '))+'</p><p>'+E(m.b)+'</p><div class="rob"><a class="p" href="../manga/'+m.s+'/">Where to read →</a><button type="button" id="roSave">＋ Plan to read</button><button type="button" id="roSh">📤 Share</button></div></div>';
 $('#roSave').onclick=()=>{try{const id=${JSON.stringify(Object.fromEntries(OFF.map(m => [m.slug, m.id])))}[m.s],sh=JSON.parse(localStorage.getItem('inkdex.shelf')||'{}'),sv=JSON.parse(localStorage.getItem('inkdex.saved')||'[]');if(!sh[id])sh[id]={s:'plan',t:Date.now()};if(!sv.includes(id))sv.push(id);localStorage.setItem('inkdex.shelf',JSON.stringify(sh));localStorage.setItem('inkdex.saved',JSON.stringify(sv));$('#roSave').textContent='✓ On your shelf'}catch(e){}};
 $('#roSh').onclick=async()=>{const t='The Inkdex manga roulette told me to read '+m.t+' 🎰 Spin yours: ${url}';try{if(navigator.share){await navigator.share({text:t});return}}catch(e){return}try{await navigator.clipboard.writeText(t);$('#roSh').textContent='Copied!'}catch(e){prompt('Copy this:',t)}}}
$('#roGo').onclick=spin})()</script>`;
  return page({ title: 'Manga Roulette: Random Manga Picker | Inkdex', desc: `Spin the manga roulette to get a random manga to read. Filter by genre, length, finished series or ones with an anime. ${OFF.length} hand-picked series.`, url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Manga Roulette', url, applicationCategory: 'EntertainmentApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] });
};
