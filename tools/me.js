// "My Inkdex": a personal manga shelf, achievement badges and a shareable shelf card.
// Everything is read from the visitor's own browser (localStorage keys inkdex.*), so it needs
// no account and it's covered by Save my data / Google sync automatically.
//   inkdex.shelf   {seriesId: {s:'reading'|'plan'|'done'|'dropped', t}}  set on series pages and here
module.exports = ({ OFF, page, esc, SITE }) => {
  const rel = '../', url = SITE + 'me/';
  const data = OFF.map(m => ({ i: m.id, t: m.title, s: m.slug, v: m.vols || 0, g: m.genres[0] || '', G: m.genres }));
  const body = `<style>
.me-top{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin:6px 0 10px}.me-top h1{margin:0}
.me-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;list-style:none;padding:0;margin:12px 0 20px}
.me-stats li{background:var(--bg2,#f3f0ea);border-radius:14px;padding:12px;text-align:center}.me-stats b{display:block;font-size:26px;font-family:"Dela Gothic One","Arial Black",sans-serif}.me-stats small{opacity:.75}
.me-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.me-tabs button{font-weight:900;border:3px solid var(--edge,#111);border-radius:999px;padding:8px 14px;background:var(--bg,#fff);color:inherit;cursor:pointer}.me-tabs button.on{background:#d93216;border-color:#d93216;color:#fff}
.me-goal{border:3px solid var(--edge,#111);border-radius:18px;padding:16px;margin:0 0 22px;background:var(--card,#fff);box-shadow:5px 5px 0 var(--edge,#111)}.me-goal h2{margin:0 0 6px}.me-goal .bar{height:22px;border:3px solid var(--edge,#111);border-radius:999px;overflow:hidden;background:var(--bg2,#f3f0ea);margin:10px 0 6px}.me-goal .bar i{display:block;height:100%;background:linear-gradient(90deg,#d93216,#f2a900);transition:width .6s}.me-goal .opts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.me-goal button{font:inherit;font-weight:800;border:2px solid var(--edge,#111);border-radius:999px;padding:7px 14px;background:var(--bg,#fff);color:inherit;cursor:pointer}.me-goal button.on{background:#111;color:#fff}
.me-fr{border:3px solid var(--edge,#111);border-radius:18px;padding:16px;margin:0 0 22px;background:linear-gradient(135deg,rgba(217,50,22,.10),rgba(242,169,0,.14));box-shadow:5px 5px 0 var(--edge,#111)}.me-fr h2{margin:0 0 6px}.me-fr .pct{font:clamp(44px,12vw,72px)/1 "Dela Gothic One","Arial Black",sans-serif;color:var(--red,#d93216)}.me-fr .row{display:flex;gap:12px;overflow-x:auto;padding:6px 0}.me-fr .row a{flex:none;width:96px;text-decoration:none;color:inherit;font-size:13px;font-weight:700;line-height:1.2}.me-fr .row img{width:96px;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:6px;display:block;margin-bottom:4px}.me-fr button{font:inherit;font-weight:800;border:2px solid var(--edge,#111);border-radius:999px;padding:4px 10px;background:var(--bg,#fff);color:inherit;cursor:pointer;font-size:12px;margin-top:4px}
.me-tabs small{opacity:.8;font-weight:700}
.me-shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:14px;list-style:none;padding:0;margin:0 0 10px}
.me-shelf li{position:relative}.me-shelf a{display:block;text-decoration:none;color:inherit}.me-shelf img{width:100%;height:auto;aspect-ratio:2/3;object-fit:cover;border:3px solid var(--edge,#111);border-radius:6px;display:block;background:#ddd}
.me-shelf b{display:block;font-size:14px;line-height:1.2;margin-top:6px}.me-shelf small{opacity:.7;font-size:12px}
.me-shelf select{width:100%;margin-top:4px;font:inherit;font-size:13px;padding:4px;border-radius:8px;border:2px solid var(--edge,#111);background:var(--bg,#fff);color:inherit}
.me-empty{background:var(--bg2,#f3f0ea);border-radius:14px;padding:18px;text-align:center}
.me-badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;list-style:none;padding:0;margin:10px 0 22px}
.me-badges li{border:3px solid var(--edge,#111);border-radius:14px;padding:12px;text-align:center;background:var(--card,#fff)}
.me-badges li.off{color:#5f5f5f;border-style:dashed;border-color:#9a9a9a}.me-badges li.off .e{filter:grayscale(1);opacity:.5}.me-badges li.off small{opacity:1}.me-badges .e{font-size:34px;display:block}.me-badges b{display:block}.me-badges small{opacity:.8;font-size:12px}
.me-badges a{color:inherit}
.me-card{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0 18px}.me-btn{font-weight:900;font-size:16px;border:3px solid var(--edge,#111);border-radius:999px;padding:11px 20px;background:#d93216;color:#fff;cursor:pointer;text-decoration:none;display:inline-flex;gap:8px;align-items:center}.me-btn.alt{background:var(--bg,#fff);color:inherit}
#meCanvas{max-width:100%;width:360px;border:3px solid var(--edge,#111);border-radius:12px;display:block;margin:10px 0}#meCanvas[hidden]{display:none}
.me-add{display:flex;gap:8px;margin:0 0 14px}.me-add input{flex:1;min-width:0;font-size:16px;padding:10px 12px;border:3px solid var(--edge,#111);border-radius:12px;background:var(--bg,#fff);color:inherit}
.me-sug{list-style:none;padding:0;margin:-8px 0 14px;border:2px solid var(--edge,#111);border-radius:12px;overflow:hidden;background:var(--card,#fff)}.me-sug[hidden]{display:none}.me-sug li{padding:9px 12px;cursor:pointer}.me-sug li:hover{background:#d9321622}
</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / My Inkdex</p>
<div class="me-top"><h1 class="d">⭐ My <span>Inkdex</span></h1></div>
<p class="lede">Your manga shelf, your badges and your stats, all in one place. Saved on this device with no account. <a href="${rel}my-data/">Back it up or move it</a>.</p>
<section class="me-fr" id="meFriend" hidden aria-live="polite"></section>
<ul class="me-stats" id="meStats"></ul>
<section class="me-goal" id="meGoal" aria-live="polite"></section>

<h2 class="d">📚 My shelf</h2>
<div class="me-add"><input id="meAdd" placeholder="Add a manga to your shelf…" autocomplete="off" aria-label="Add a manga"></div><ul class="me-sug" id="meSug" hidden></ul>
<div class="me-tabs" id="meTabs" role="tablist"></div>
<ul class="me-shelf" id="meShelf"></ul>

<h2 class="d">🏅 Badges</h2>
<p id="meBadgeLine" class="note"></p>
<ul class="me-badges" id="meBadges"></ul>

<h2 class="d">📤 Share your shelf</h2>
<p>Send friends a link to your shelf: they see what you read and get a <b>taste match score</b>. Or make an image to post on TikTok, Instagram or Reddit.</p>
<div class="me-card"><button class="me-btn" id="meLink" type="button">🔗 Copy my shelf link</button><button class="me-btn alt" id="meMake" type="button">🖼️ Make my shelf card</button><button class="me-btn alt" id="meSave" type="button" hidden>⬇️ Save image</button></div>
<canvas id="meCanvas" width="1080" height="1350" hidden></canvas>
<script>(()=>{
const D=${JSON.stringify(data)},BY={};D.forEach(m=>BY[m.i]=m);
const $=s=>document.querySelector(s),E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const ST={reading:['📖','Reading'],plan:['🗓️','Plan to read'],done:['✅','Completed'],dropped:['✖️','Dropped']};
let shelf=J('inkdex.shelf')||{},tab='reading';
const saved=()=>(J('inkdex.saved')||[]).filter(i=>BY[i]),prog=()=>J('inkdex.progress')||{};
// Anything in My list without a status shows up as "Plan to read".
const status=i=>shelf[i]?shelf[i].s:(saved().includes(i)?'plan':null);
const all=()=>{const ids=new Set([...Object.keys(shelf).filter(i=>BY[i]),...saved()]);return[...ids].filter(i=>status(i))};
function setStatus(i,s){if(s)shelf[i]={s,t:Date.now()};else{delete shelf[i];const sv=J('inkdex.saved')||[];W('inkdex.saved',sv.filter(x=>x!==i))}W('inkdex.shelf',shelf);if(s){const sv=J('inkdex.saved')||[];if(!sv.includes(i)){sv.push(i);W('inkdex.saved',sv)}}draw()}
function stats(){const p=prog(),d=J('inkdex.daily')||{},cc=J('inkdex.cc')||{},ids=all();
  const vols=Object.values(p).reduce((a,x)=>a+(+x.v||0),0)+ids.filter(i=>status(i)==='done'&&!p[i]).reduce((a,i)=>a+(BY[i].v||0),0);
  return{n:ids.length,done:ids.filter(i=>status(i)==='done').length,reading:ids.filter(i=>status(i)==='reading').length,vols,eps:Object.values(cc.read||{}).reduce((a,r)=>a+(r.length||0),0),dWon:d.won||0,dBest:d.best||0,dStreak:d.streak||0,subs:Object.keys(cc.subs||{}).length,
    tier:!!localStorage.getItem('inkdex.tierlist'),studio:!!localStorage.getItem('inkdex.studio.seen'),hero:!!localStorage.getItem('inkdex.hero'),hl:(J('inkdex.hl')||{}).best||0,rated:Object.keys(J('inkdex.ratings')||{}).length,genres:new Set(ids.map(i=>BY[i].g)).size}}
const BADGES=[['📌','Collector','Put a manga on your shelf',s=>s.n>=1,'#meAdd'],['📚','Shelf builder','10 manga on your shelf',s=>s.n>=10,'#meAdd'],['✅','Finisher','Complete a manga',s=>s.done>=1,'../short-manga/'],['🏁','Binger','Complete 5 manga',s=>s.done>=5,'../completed-manga/'],
  ['📖','Bookworm','50 volumes read',s=>s.vols>=50,''],['🌈','Explorer','Manga from 5 genres',s=>s.genres>=5,'../manga/'],['🎯','Detective','Win a daily game',s=>s.dWon>=1,'../daily/'],['🔥','On fire','3-day daily streak',s=>s.dBest>=3,'../daily/'],['⚡','Unstoppable','7-day daily streak',s=>s.dBest>=7,'../daily/'],['🧠','Manga master','Win 25 daily games',s=>s.dWon>=25,'../daily/'],
  ['🏆','Critic','Make a tier list',s=>s.tier,'../tier-list/'],['⭐','Reviewer','Rate 5 series with stars',s=>s.rated>=5,'../manga/'],['🦸','Hero','Take the manga hero quiz',s=>s.hero,'../hero-quiz/'],['⬆️','Streaker','Score 10 in Higher or Lower',s=>s.hl>=10,'../higher-lower/'],['🎨','Artist','Open Inkdex Studio',s=>s.studio,'../studio/'],['💌','Indie fan','Read a Creator Corner episode',s=>s.eps>=1,'../creators/'],['🔔','Supporter','Subscribe to a creator',s=>s.subs>=1,'../creators/']];
function draw(){const s=stats();
  $('#meStats').innerHTML=[[s.n,'on my shelf'],[s.reading,'reading now'],[s.done,'completed'],[s.vols,'volumes read'],[s.dStreak+' 🔥','daily streak'],[BADGES.filter(b=>b[3](s)).length+'/'+BADGES.length,'badges']].map(([n,t])=>'<li><b>'+n+'</b><small>'+t+'</small></li>').join('');
  const ids=all();$('#meTabs').innerHTML=Object.entries(ST).map(([k,[e,t]])=>'<button type="button" role="tab" data-t="'+k+'" class="'+(k===tab?'on':'')+'">'+e+' '+t+' <small>'+ids.filter(i=>status(i)===k).length+'</small></button>').join('');
  const list=ids.filter(i=>status(i)===tab).sort((a,b)=>((shelf[b]||{}).t||0)-((shelf[a]||{}).t||0)),p=prog();
  $('#meShelf').innerHTML=list.length?list.map(i=>{const m=BY[i],pv=p[i]?p[i].v:0;return'<li><a href="../manga/'+m.s+'/"><img src="../covers/'+m.s+'.svg" alt="" loading="lazy" width="110" height="165"><b>'+E(m.t)+'</b></a>'+((J('inkdex.ratings')||{})[i]?'<small style="color:#b57f00;opacity:1;font-weight:800" aria-label="'+(J('inkdex.ratings')||{})[i]+' stars">'+'★'.repeat((J('inkdex.ratings')||{})[i])+'</small><br>':'')+'<small>'+(pv?'Vol '+pv+(m.v?' of '+m.v:''):m.v?m.v+' volumes':'')+'</small><select data-i="'+i+'" aria-label="Status for '+E(m.t)+'">'+Object.entries(ST).map(([k,[e,t]])=>'<option value="'+k+'"'+(k===tab?' selected':'')+'>'+e+' '+t+'</option>').join('')+'<option value="">🗑️ Remove</option></select></li>'}).join('')
    :'<li class="me-empty" style="grid-column:1/-1">Nothing here yet. Add a manga above, or tap '+ST[tab][0]+' <b>'+ST[tab][1]+'</b> on any <a href="../manga/">series page</a>.</li>';
  const got=BADGES.filter(b=>b[3](s)).length;$('#meBadgeLine').textContent=got?'You have '+got+' of '+BADGES.length+' badges. Grey ones show how to unlock them.':'Unlock badges by using Inkdex. Tap a grey badge to see how.';
  $('#meBadges').innerHTML=BADGES.map(([e,n,h,t,l])=>{const on=t(s);return'<li class="'+(on?'':'off')+'">'+(l&&!on?'<a href="'+l+'">':'')+'<span class="e">'+e+'</span><b>'+n+'</b><small>'+h+'</small>'+(l&&!on?'</a>':'')+'</li>'}).join('')}
$('#meTabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;draw()}};
$('#meShelf').onchange=e=>{const sel=e.target.closest('select');if(sel)setStatus(sel.dataset.i,sel.value)};
// Add to shelf with autocomplete
const inp=$('#meAdd'),sug=$('#meSug'),nm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'');
inp.oninput=()=>{const q=nm(inp.value.trim());if(!q){sug.hidden=true;return}const l=D.filter(m=>nm(m.t).includes(q)).slice(0,6);sug.innerHTML=l.map(m=>'<li data-i="'+m.i+'">'+E(m.t)+(status(m.i)?' <small>('+ST[status(m.i)][1]+')</small>':'')+'</li>').join('');sug.hidden=!l.length};
sug.onclick=e=>{const li=e.target.closest('li');if(!li)return;const i=li.dataset.i;setStatus(i,tab==='dropped'?'plan':tab);inp.value='';sug.hidden=true};
inp.onkeydown=e=>{if(e.key==='Enter'){const li=sug.querySelector('li');if(li&&!sug.hidden)li.click()}};
// Shelf card
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
$('#meMake').onclick=async()=>{const c=$('#meCanvas'),x=c.getContext('2d'),s=stats(),W2=1080;
  x.fillStyle='#111';x.fillRect(0,0,W2,1350);x.fillStyle='#d93216';x.fillRect(0,0,W2,14);x.fillRect(0,1336,W2,14);
  try{await document.fonts.load('80px "Dela Gothic One"')}catch(e){}
  x.fillStyle='#fff';x.font='72px "Dela Gothic One","Arial Black",sans-serif';x.textAlign='center';x.fillText('MY MANGA SHELF',W2/2,130);
  x.font='700 34px system-ui,sans-serif';x.fillStyle='#ffcc00';x.fillText(s.n+' on my shelf  ·  '+s.done+' completed  ·  '+s.vols+' volumes',W2/2,190);
  const pick=all().sort((a,b)=>{const r={reading:0,done:1,plan:2,dropped:3};return r[status(a)]-r[status(b)]}).slice(0,9);
  const n=pick.length,cols=n<=1?1:n<=4?2:3,rows=Math.max(1,Math.ceil(n/cols)),gap=30,areaT=235,areaH=920;
  let w=Math.min((W2-120-(cols-1)*gap)/cols,((areaH-(rows-1)*gap)/rows)/1.5);if(cols===1)w=Math.min(w,440);const h=w*1.5,top=areaT+(areaH-(rows*h+(rows-1)*gap))/2;
  if(!n){x.font='700 44px system-ui,sans-serif';x.fillStyle='#fff';x.fillText('My shelf is just getting started 🌱',W2/2,areaT+areaH/2)}
  for(let k=0;k<n;k++){const r=Math.floor(k/cols),inRow=Math.min(cols,n-r*cols),rowW=inRow*w+(inRow-1)*gap,ox=(W2-rowW)/2+(k%cols)*(w+gap),cy=top+r*(h+gap);
    const im=await img('../covers/'+BY[pick[k]].s+'.svg');if(im)x.drawImage(im,ox,cy,w,h);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(ox,cy,w,h);
    x.font=Math.round(w/7)+'px system-ui';x.fillText(ST[status(pick[k])][0],ox+w-w/9,cy+w/6)}
  const got=BADGES.filter(b=>b[3](s));x.font='54px system-ui';x.fillText(got.map(b=>b[0]).join(' ')||'🌱',W2/2,1225);
  x.font='700 30px system-ui,sans-serif';x.fillStyle='#fff';x.fillText('Make yours free: inkdexmanga.github.io/me',W2/2,1295);
  c.hidden=false;$('#meSave').hidden=false};
$('#meSave').onclick=()=>$('#meCanvas').toBlob(async b=>{const f=new File([b],'my-manga-shelf.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f],title:'My manga shelf'});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='my-manga-shelf.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png');
// Reading challenge: finish N series in a year. Completions count by the date you marked them Completed.
function goal(){const now=new Date(),dec=now.getMonth()===11,yr=dec?now.getFullYear()+1:now.getFullYear(),G=J('inkdex.goal')||{},g=G[yr]||0;
  const doneIn=y=>Object.values(shelf).filter(x=>x.s==='done'&&new Date(x.t).getFullYear()===y).length,n=doneIn(yr),thisYr=dec?doneIn(now.getFullYear()):n;
  const opts=[6,12,24,52].map(v=>'<button type="button" data-g="'+v+'" class="'+(g===v?'on':'')+'">'+v+' series</button>').join('')+'<button type="button" data-g="c">Custom</button>';
  $('#meGoal').innerHTML='<h2 class="d">🎯 '+yr+' reading challenge</h2>'+(g?'<p style="margin:0"><b>'+n+' of '+g+'</b> series finished'+(n>=g?' 🎉 Challenge complete!':dec?'. It starts January 1: get ready!':', '+Math.max(0,g-n)+' to go.')+'</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+g+'" aria-valuenow="'+n+'"><i style="width:'+Math.min(100,n/g*100)+'%"></i></div>':'<p style="margin:0">How many manga series will you finish in '+yr+'? Pick a goal. Mark a series ✅ Completed and it counts.</p>')+
    (dec?'<p class="note" style="margin:6px 0 0">So far in '+now.getFullYear()+' you finished '+thisYr+'. <a href="../wrapped/">See your '+now.getFullYear()+' Manga Wrapped →</a></p>':'')+'<div class="opts">'+opts+'</div>';
  $('#meGoal').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;let v=b.dataset.g==='c'?parseInt(prompt('How many series will you finish in '+yr+'?',g||10),10):+b.dataset.g;if(!(v>0&&v<1000))return;const G2=J('inkdex.goal')||{};G2[yr]=v;W('inkdex.goal',G2);goal()}}
const _draw=draw;draw=function(){_draw();goal()};
// Shelf links: #s=<base64url of "name|id.status.rating,...">. A friend's shelf is shown, never saved over yours.
const SC={reading:'r',plan:'p',done:'d',dropped:'x'},CS={r:'reading',p:'plan',d:'done',x:'dropped'};
const b64e=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
$('#meLink').onclick=async()=>{const R=J('inkdex.ratings')||{},ids=all();if(!ids.length){alert('Add some manga to your shelf first!');return}
  let nm=localStorage.getItem('inkdex.name')||'';const a=prompt('Your name for the link (optional):',nm);if(a===null)return;nm=a.trim().slice(0,24);try{localStorage.setItem('inkdex.name',nm)}catch(e){}
  const enc=nm.replace(/[|]/g,'')+'|'+ids.slice(0,120).map(i=>i.slice(1)+'.'+SC[status(i)]+(R[i]?'.'+R[i]:'')).join(',');
  const u=location.origin+location.pathname+'#s='+b64e(enc),t=(nm||'My')+(nm?'\\'s':'')+' manga shelf on Inkdex: see how our taste matches 👀 '+u;
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text:t});return}}catch(e){return}
  try{await navigator.clipboard.writeText(u);$('#meLink').textContent='✓ Link copied!';setTimeout(()=>$('#meLink').textContent='🔗 Copy my shelf link',2500)}catch(e){prompt('Copy your link:',u)}};
const vec=(entries)=>{const v={};for(const [i,s,r] of entries){const w=(s==='done'||s==='reading'?2:s==='plan'?1:-.5)+(r?(r-3)*.6:0);(BY[i].G||[]).forEach((g,k)=>v[g]=(v[g]||0)+w*(3-k)/3)}return v};
const cos=(a,b)=>{let d=0,na=0,nb=0;for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]||0,y=b[k]||0;d+=x*y;na+=x*x;nb+=y*y}return na&&nb?d/Math.sqrt(na*nb):0};
function friend(){const m=location.hash.match(/^#s=([\\w-]+)/);const box=$('#meFriend');if(!m){box.hidden=true;return}
  let name='',F=[];try{const [n,list]=b64d(m[1]).split('|');name=n;F=(list||'').split(',').map(x=>x.split('.')).map(([n,s,r])=>['o'+n,CS[s],+r||0]).filter(([i,s])=>BY[i]&&s)}catch(e){box.hidden=false;box.innerHTML='<p>That shelf link looks broken. Ask your friend to copy it again.</p>';return}
  const R=J('inkdex.ratings')||{},mine=all().map(i=>[i,status(i),R[i]||0]),mineSet=new Set(mine.map(x=>x[0]));
  const both=F.filter(([i,s])=>mineSet.has(i)&&s!=='dropped'),c=cos(vec(F),vec(mine));
  const pct=mine.length?Math.max(1,Math.min(99,Math.round(c*80+Math.min(both.length,10)*2))):null;
  const recs=F.filter(([i,s,r])=>!mineSet.has(i)&&s!=='dropped').sort((a,b)=>(b[2]-a[2])||((b[1]==='done')-(a[1]==='done'))).slice(0,12);
  const who=name?E(name):'Your friend',card=(i,extra)=>'<a href="../manga/'+BY[i].s+'/"><img src="../covers/'+BY[i].s+'.svg" alt="" loading="lazy" width="96" height="144">'+E(BY[i].t)+'</a>'+(extra||'');
  const verdict=pct===null?'':pct>=80?'Taste twins! 🔥':pct>=60?'Very similar taste 🤝':pct>=40?'Some overlap, lots to swap 🔄':'Opposites attract 😅';
  box.hidden=false;box.innerHTML='<h2 class="d">👋 '+who+(name?'\\'s':'\\'s')+' manga shelf</h2><p style="margin:0 0 8px">'+F.length+' series · '+F.filter(x=>x[1]==='done').length+' completed</p>'+
   (pct===null?'<p><b>Add a few manga to your own shelf below</b> to see your taste match with '+who+'.</p>':'<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="pct">'+pct+'%</span><div><b>Taste match</b><br>'+verdict+(both.length?'<br><small>You both have '+both.length+' series in common</small>':'')+'</div></div>')+
   (both.length?'<h3>You both like</h3><div class="row">'+both.slice(0,12).map(([i])=>'<span>'+card(i)+'</span>').join('')+'</div>':'')+
   (recs.length?'<h3>From '+who+'\\'s shelf for you</h3><div class="row">'+recs.map(([i,s,r])=>'<span>'+card(i,(r?'<div style="color:#b57f00;font-size:12px">'+'★'.repeat(r)+'</div>':'')+'<button type="button" data-add="'+i+'">＋ Plan to read</button>')+'</span>').join('')+'</div>':'')+
   '<p style="margin:10px 0 0"><button type="button" id="meMine" style="font-size:14px;padding:8px 14px">Make my own link ↓</button></p>';
  box.onclick=e=>{const a=e.target.closest('[data-add]');if(a){setStatus(a.dataset.add,'plan');a.textContent='✓ Added';a.disabled=true;friend()}if(e.target.id==='meMine'){$('#meLink').scrollIntoView({behavior:'smooth',block:'center'})}}}
addEventListener('hashchange',friend);
const _draw2=draw;draw=function(){_draw2();friend()};
draw();
})()</script>`;
  return page({ title: 'My Inkdex: Your Manga Shelf, Badges and Stats | Inkdex', desc: 'Track what you are reading, what you finished and what to read next. Earn badges, keep your daily streak and share your manga shelf. Free, no account needed.', url, rel, body, jsonld: [] });
};
