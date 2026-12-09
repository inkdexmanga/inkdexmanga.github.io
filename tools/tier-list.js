// Builds /tier-list/: a drag-and-drop manga tier list maker that exports a shareable PNG.
// Called from build-pages.js with the catalog and the shared page() template.
module.exports = function tierListPage({ OFF, page, esc, SITE, GENRES }) {
  const items = OFF.map(m => ({ t: m.title, s: m.slug, g: m.genres }));
  const body = `<p class="crumb"><a href="../">Inkdex</a> / Tier list maker</p>
<h1 class="d">Manga tier list maker</h1>
<p class="lede">Rank your favourite manga from S to D. Drag covers into tiers (or tap a cover, then tap a tier), then download the picture or share a link. Nothing to sign up for.</p>
<div class="tl-bar">
  <input id="tlTitle" class="tl-title" value="My manga tier list" maxlength="40" aria-label="Tier list title">
  <span class="tl-btns">
    <button type="button" class="tl-b tl-go" id="tlPng">⬇ Download image</button>
    <button type="button" class="tl-b" id="tlShare">🔗 Share link</button>
    <button type="button" class="tl-b" id="tlReset">Reset</button>
  </span>
</div>
<p class="tl-msg" id="tlMsg" role="status" aria-live="polite"></p>
<div id="tiers" class="tiers"></div>
<div class="tl-pool-h">
  <h2 class="d">Series</h2>
  <input id="tlQ" type="search" placeholder="Search…" aria-label="Search series">
  <select id="tlG" aria-label="Filter by genre"><option value="">All genres</option>${GENRES.map(g => `<option>${esc(g)}</option>`).join('')}</select>
</div>
<div id="pool" class="tl-pool" data-tier="pool"></div>
<p class="lede" style="margin-top:22px">Want something new to rank? <a href="../">Browse every series</a> or try the <a href="../anime-to-manga/">anime-to-manga guides</a>.</p>
<style>
.tl-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:16px 0 6px}
.tl-title{flex:1 1 220px;font:900 20px/1.2 'Zen Kaku Gothic New',system-ui,sans-serif;padding:10px 12px;border-radius:10px;border:2px solid var(--line,#8884);background:var(--bg2);color:inherit}
.tl-btns{display:flex;gap:8px;flex-wrap:wrap}
.tl-b{font:700 14px system-ui,sans-serif;padding:10px 14px;border-radius:999px;border:2px solid currentColor;background:none;color:inherit;cursor:pointer}
.tl-go{background:#e8381b;border-color:#e8381b;color:#fff}
.tl-msg{min-height:1.4em;margin:4px 0;font-weight:700;color:#e8381b}
.tiers{border-radius:12px;overflow:hidden;border:2px solid #111}
.tier{display:flex;min-height:96px;background:#1b1b20;border-top:2px solid #111}
.tier:first-child{border-top:0}
.tier .lab{flex:0 0 72px;display:grid;place-items:center;font:400 30px 'Dela Gothic One',system-ui,sans-serif;color:#111}
.tier .row,.tl-pool{flex:1;display:flex;flex-wrap:wrap;gap:6px;padding:6px;align-content:flex-start;min-height:84px}
.tier.hot .row,.tl-pool.hot{background:#ffffff1a}
.tl-pool{background:var(--bg2);border-radius:12px;min-height:120px}
.tl-pool-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:22px 0 8px}
.tl-pool-h h2{margin:0}
.tl-pool-h input,.tl-pool-h select{font:500 15px system-ui,sans-serif;padding:8px 10px;border-radius:8px;border:2px solid var(--line,#8884);background:var(--bg2);color:inherit}
.tc{width:56px;aspect-ratio:2/3;border-radius:5px;overflow:hidden;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:manipulation;position:relative;box-shadow:0 2px 6px #0006;padding:0;border:0;background:#333}
.tc img{width:100%;height:100%;display:block;pointer-events:none}
.tc.sel{outline:3px solid #ffd400;outline-offset:2px}
.tc.ghost{position:fixed;z-index:99;pointer-events:none;transform:rotate(-4deg) scale(1.08);opacity:.9}
.tc.hide{display:none}
@media(min-width:700px){.tc{width:70px}.tier .lab{flex-basis:90px}}
</style>
<script>
(()=>{
const ITEMS=${JSON.stringify(items).replace(/</g, '\\u003c')};
const TIERS=[['S','#ff5a5f'],['A','#ff9f43'],['B','#ffd93d'],['C','#7bd389'],['D','#5fa8ff']];
const KEY='inkdex.tierlist';
const $=s=>document.querySelector(s),msg=t=>{$('#tlMsg').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('#tlMsg').textContent='',3500)};
const tiersEl=$('#tiers'),pool=$('#pool');
tiersEl.innerHTML=TIERS.map(([l,c])=>'<div class="tier" data-tier="'+l+'"><div class="lab" style="background:'+c+'">'+l+'</div><div class="row" data-tier="'+l+'"></div></div>').join('');
const el={};
ITEMS.forEach((it,i)=>{const b=document.createElement('button');b.type='button';b.className='tc';b.dataset.i=i;b.title=it.t;b.setAttribute('aria-label',it.t);b.innerHTML='<img src="../covers/'+it.s+'.svg" alt="" loading="lazy" width="300" height="450">';el[i]=b;pool.appendChild(b)});
const rowOf=t=>t==='pool'?pool:tiersEl.querySelector('.row[data-tier="'+t+'"]');
// State: {title, tiers:{S:[i...],...}}
const state=()=>{const o={title:$('#tlTitle').value,tiers:{}};TIERS.forEach(([l])=>o.tiers[l]=[...rowOf(l).children].map(c=>+c.dataset.i));return o};
const apply=o=>{if(!o)return;if(o.title)$('#tlTitle').value=o.title;TIERS.forEach(([l])=>(o.tiers&&o.tiers[l]||[]).forEach(i=>{if(el[i])rowOf(l).appendChild(el[i])}))};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state()))}catch(e){}};
// Load from a shared link first, otherwise from this browser.
const fromHash=()=>{const h=new URLSearchParams(location.hash.slice(1));if(!h.has('t'))return null;const o={title:h.get('n')||'',tiers:{}};const slugs=Object.fromEntries(ITEMS.map((x,i)=>[x.s,i]));h.get('t').split('|').forEach((part,k)=>{if(TIERS[k])o.tiers[TIERS[k][0]]=part?part.split(',').map(s=>slugs[s]).filter(x=>x!=null):[]});return o};
const shared=fromHash();
apply(shared||(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}})());
if(shared)msg('Someone shared their tier list with you. Rearrange it to make your own!');
let sel=null;const unsel=()=>{if(sel)sel.classList.remove('sel');sel=null};
const place=(card,row,before)=>{if(before&&before!==card)row.insertBefore(card,before);else row.appendChild(card);save()};
// Tap a cover, then tap a tier (works everywhere, including phones).
document.addEventListener('click',e=>{if(drag.moved)return;const c=e.target.closest('.tc');if(c&&!c.classList.contains('ghost')){if(sel===c){unsel();return}if(sel&&c.parentElement!==pool&&sel!==c){place(sel,c.parentElement,c);unsel();return}unsel();sel=c;c.classList.add('sel');msg('Now tap a tier to place '+ITEMS[c.dataset.i].t);return}const r=e.target.closest('[data-tier]');if(sel&&r){const row=r.classList.contains('tier')?r.querySelector('.row'):r;place(sel,row);unsel();msg('')}});
// Drag with a mouse or pen.
const drag={c:null,g:null,x:0,y:0,moved:false};
const target=(x,y)=>{const t=document.elementFromPoint(x,y);if(!t)return null;const row=t.closest('.row,.tl-pool')||(t.closest('.tier')&&t.closest('.tier').querySelector('.row'));if(!row)return null;const over=t.closest('.tc');return{row,before:over&&over.parentElement===row?over:null}};
let hot=null;const setHot=n=>{if(hot)hot.classList.remove('hot');hot=n;if(hot)hot.classList.add('hot')};
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button)return;const c=e.target.closest('.tc');if(!c)return;drag.c=c;drag.x=e.clientX;drag.y=e.clientY;drag.moved=false});
document.addEventListener('pointermove',e=>{if(!drag.c)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;if(!drag.moved){drag.moved=true;unsel();drag.g=drag.c.cloneNode(true);drag.g.classList.add('ghost');drag.g.style.width=drag.c.offsetWidth+'px';document.body.appendChild(drag.g);drag.c.style.opacity='.3'}drag.g.style.left=(e.clientX-drag.c.offsetWidth/2)+'px';drag.g.style.top=(e.clientY-drag.c.offsetHeight/2)+'px';const t=target(e.clientX,e.clientY);setHot(t&&(t.row.closest('.tier')||t.row))});
document.addEventListener('pointerup',e=>{if(!drag.c)return;if(drag.moved){const t=target(e.clientX,e.clientY);if(t)place(drag.c,t.row,t.before);drag.g.remove();drag.c.style.opacity='';setHot(null);setTimeout(()=>drag.moved=false,0)}drag.c=null});
$('#tlTitle').addEventListener('input',save);
// Search and genre filter for the pool.
const filt=()=>{const q=$('#tlQ').value.trim().toLowerCase(),g=$('#tlG').value;[...pool.children].forEach(c=>{const it=ITEMS[c.dataset.i];c.classList.toggle('hide',!!(q&&!it.t.toLowerCase().includes(q))||!!(g&&!it.g.includes(g)))})};
$('#tlQ').addEventListener('input',filt);$('#tlG').addEventListener('change',filt);
$('#tlReset').addEventListener('click',()=>{if(!confirm('Move every cover back to the list?'))return;Object.values(el).sort((a,b)=>a.dataset.i-b.dataset.i).forEach(c=>pool.appendChild(c));save();filt()});
const link=()=>{const o=state();const t=TIERS.map(([l])=>o.tiers[l].map(i=>ITEMS[i].s).join(',')).join('|');return location.origin+location.pathname+'#'+new URLSearchParams({n:o.title,t}).toString()};
$('#tlShare').addEventListener('click',async()=>{const u=link();try{if(navigator.share){await navigator.share({title:$('#tlTitle').value,text:'My manga tier list. Do you agree?',url:u});return}await navigator.clipboard.writeText(u);msg('Link copied! Paste it anywhere.')}catch(e){if(e&&e.name==='AbortError')return;prompt('Copy this link:',u)}});
// Draw the tier list onto a canvas and download it as a PNG.
const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
$('#tlPng').addEventListener('click',async()=>{
  const o=state();const W=1080,lab=130,cw=96,ch=144,gap=8,pad=10,per=Math.floor((W-lab-pad*2+gap)/(cw+gap));
  const rows=TIERS.map(([l])=>Math.max(1,Math.ceil(o.tiers[l].length/per)));
  const head=120,foot=70,H=head+rows.reduce((a,n)=>a+n*(ch+gap)+pad*2-gap,0)+foot;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle='#0c0c0e';x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.font='900 46px "Dela Gothic One","Zen Kaku Gothic New",system-ui,sans-serif';x.textBaseline='middle';x.fillText(o.title||'My manga tier list',30,head/2,W-60);
  let y=head;
  for(let k=0;k<TIERS.length;k++){const [l,c]=TIERS[k],hgt=rows[k]*(ch+gap)+pad*2-gap;x.fillStyle=c;x.fillRect(0,y,lab,hgt);x.fillStyle='#111';x.font='64px "Dela Gothic One",system-ui,sans-serif';x.textAlign='center';x.fillText(l,lab/2,y+hgt/2);x.textAlign='left';x.fillStyle='#1b1b20';x.fillRect(lab,y,W-lab,hgt);
    const ids=o.tiers[l];for(let j=0;j<ids.length;j++){const img=await load('../covers/'+ITEMS[ids[j]].s+'.svg');const cx=lab+pad+(j%per)*(cw+gap),cy=y+pad+Math.floor(j/per)*(ch+gap);if(img)x.drawImage(img,cx,cy,cw,ch);else{x.fillStyle='#333';x.fillRect(cx,cy,cw,ch)}}
    x.fillStyle='#0c0c0e';x.fillRect(0,y+hgt,W,3);y+=hgt+3}
  x.fillStyle='#e8381b';x.fillRect(0,H-foot,W,foot);x.fillStyle='#fff';x.font='700 28px system-ui,sans-serif';x.fillText('Make yours at inkdexmanga.github.io/tier-list',30,H-foot/2);
  cv.toBlob(async b=>{const f=new File([b],'manga-tier-list.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[f],title:o.title});return}}catch(e){if(e&&e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='manga-tier-list.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg('Image saved. Post it and tag your friends!')},'image/png');
});
})();
</script>`;
  const url = SITE + 'tier-list/';
  return page({
    title: 'Manga Tier List Maker: Rank Your Favorite Manga | Inkdex', desc: `Make your own manga tier list for free. Drag ${OFF.length} series like One Piece, Jujutsu Kaisen and Chainsaw Man into S to D tiers, then download the image or share a link.`,
    url, rel: '../', body, og: null,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Manga Tier List Maker', url, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }]
  });
};
