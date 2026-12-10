// /wrapped/: "Manga Wrapped", a year-in-review story built from the visitor's own saved data, plus a shareable image.
// Nothing leaves the browser. In January it shows the year that just ended.
module.exports = ({ OFF, page, esc, SITE }) => {
  const rel = '../', url = SITE + 'wrapped/';
  const D = Object.fromEntries(OFF.map(m => [m.id, { t: m.title, s: m.slug, g: m.genres, v: m.vols || 0 }]));
  const HERO = { dreamer: ['🔥', 'The Unstoppable Dreamer'], strategist: ['🧠', 'The Mastermind'], swordsman: ['⚔️', 'The Lone Swordsman'], protector: ['🛡️', 'The Kind Protector'], wildcard: ['🃏', 'The Chaotic Wildcard'], teammate: ['🏐', 'The Clutch Teammate'], rebel: ['🌑', 'The Dark Rebel'], romantic: ['🌸', 'The Hopeless Romantic'] };
  const body = `<style>
.wr{max-width:520px;margin:0 auto}
.wrs{position:relative;aspect-ratio:9/14;max-height:78vh;margin:12px auto;border:3px solid var(--edge,#111);border-radius:22px;overflow:hidden;color:#fff;cursor:pointer;user-select:none;box-shadow:6px 6px 0 var(--edge,#111)}
.wrs .sl{position:absolute;inset:0;padding:42px 26px 26px;display:flex;flex-direction:column;justify-content:center;text-align:center;opacity:0;transform:scale(.96);transition:opacity .45s,transform .45s;pointer-events:none}
.wrs .sl.on{opacity:1;transform:none}.wrs .big{font:clamp(48px,15vw,84px)/1 "Dela Gothic One","Arial Black",sans-serif;margin:8px 0}.wrs .k{font-weight:900;letter-spacing:.06em;text-transform:uppercase;font-size:14px;opacity:.85}
.wrs h2{font:clamp(24px,7vw,34px)/1.15 "Dela Gothic One","Arial Black",sans-serif;margin:8px 0}.wrs p{font-size:17px;margin:8px 0;opacity:.95}
.wrs .covers{display:flex;justify-content:center;gap:8px;margin:12px 0}.wrs .covers img{width:28%;height:auto;aspect-ratio:2/3;border:3px solid #fff;border-radius:6px}
.wrs .dots{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:4px;z-index:2}.wrs .dots i{flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.35)}.wrs .dots i.on{background:#fff}
.wrs .tap{position:absolute;bottom:12px;left:0;right:0;text-align:center;font-size:13px;opacity:.75}
.wrb{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.wrb button,.wrb a{font:inherit;font-weight:900;border:3px solid var(--edge,#111);border-radius:12px;padding:11px 16px;background:var(--red,#d93216);color:#fff;cursor:pointer;text-decoration:none}.wrb .alt{background:var(--bg,#fff);color:inherit}
@media(prefers-reduced-motion:reduce){.wrs .sl{transition:none}}
</style>
<div class="wr">
<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}me/">My Inkdex</a> / Wrapped</p>
<h1 class="d" id="wrH">Your Manga <span>Wrapped</span></h1>
<p class="note" style="margin-top:-6px">Made from what you saved on Inkdex on this device. Nothing is uploaded.</p>
<div class="wrs" id="wrS" role="region" aria-roledescription="carousel" aria-label="Your Manga Wrapped" tabindex="0"></div>
<div class="wrb"><button type="button" id="wrImg">🖼️ Save my Wrapped image</button><a class="alt" href="${rel}me/">⭐ My Inkdex</a></div>
<canvas id="wrC" width="1080" height="1920" hidden></canvas>
</div>
<script>(()=>{const D=${JSON.stringify(D)},HERO=${JSON.stringify(HERO)},$=s=>document.querySelector(s);
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const now=new Date(),Y=now.getMonth()===0?now.getFullYear()-1:now.getFullYear();$('#wrH').innerHTML='Your '+Y+' Manga <span>Wrapped</span>';
const shelf=J('inkdex.shelf')||{},R=J('inkdex.ratings')||{},P=J('inkdex.progress')||{},dy=J('inkdex.daily')||{},em=J('inkdex.emoji')||{},hl=J('inkdex.hl')||{},hero=localStorage.getItem('inkdex.hero');
const inY=t=>new Date(t).getFullYear()===Y,ent=Object.entries(shelf).filter(([i])=>D[i]);
const added=ent.filter(([,x])=>inY(x.t)),done=ent.filter(([,x])=>x.s==='done'&&inY(x.t)).map(([i])=>i);
const pool=added.length?added.map(([i])=>i):ent.map(([i])=>i);
const gc={};pool.forEach(i=>D[i].g.forEach((g,k)=>gc[g]=(gc[g]||0)+(3-k)));const topG=Object.entries(gc).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
const vols=Object.entries(P).filter(([i])=>D[i]).reduce((a,[,x])=>a+(+x.v||0),0)+done.filter(i=>!P[i]).reduce((a,i)=>a+D[i].v,0);
const fav=Object.entries(R).filter(([i])=>D[i]).sort((a,b)=>b[1]-a[1])[0];
const GV={Action:'You came for the fights and stayed for the hype.',Romance:'A certified romantic. The slow burn never stood a chance.',Comedy:'You read manga to laugh, and honestly? Correct.',Horror:'You like being scared. We are a little worried about you.',Fantasy:'Magic, quests and other worlds: you live there now.',Sports:'Every match was a final. You felt every point.','Slice of life':'Cozy reader energy. Tea, blankets, feelings.',Mystery:'You solved it before the reveal. Probably.',Thriller:'Nerves of steel. You love a page-turner.',Drama:'You read for the feelings, tears included.','Sci-fi':'Robots, space, the future: your brain lives there.',Adventure:'Always chasing the next horizon.',Supernatural:'Spirits, curses and powers: your comfort zone.',Psychological:'Mind games are your favorite kind of game.',Historical:'Samurai, vikings and empires: you read history the fun way.'};
const BG=['linear-gradient(160deg,#d93216,#5a0d0d)','linear-gradient(160deg,#2b2bd9,#0c0c3e)','linear-gradient(160deg,#f2a900,#b2420f)','linear-gradient(160deg,#1f8a4c,#0b3320)','linear-gradient(160deg,#8b2bd9,#2a0c3e)','linear-gradient(160deg,#111,#3a3a3a)','linear-gradient(160deg,#d92b7a,#3e0c24)'];
const cov=ids=>'<div class="covers">'+ids.slice(0,3).map(i=>'<img src="../covers/'+D[i].s+'.svg" alt="'+E(D[i].t)+'">').join('')+'</div>';
const S=[];
S.push('<span class="k">Inkdex presents</span><div class="big">'+Y+'</div><h2>Your year in manga</h2><p>Tap to see how you read.</p>');
if(!ent.length&&!dy.played&&!hero){S.push('<h2>Your Wrapped is empty… for now 🌱</h2><p>Add series to <b>My Inkdex</b>, mark the ones you finish, rate them and play the daily game. Your Wrapped fills itself in.</p>')}
else{
 if(ent.length)S.push('<span class="k">Your shelf</span><div class="big">'+(added.length||ent.length)+'</div><h2>series '+(added.length?'added in '+Y:'on your shelf')+'</h2>'+cov(pool));
 S.push('<span class="k">Finished</span><div class="big">'+done.length+'</div><h2>series completed</h2>'+(vols?'<p>That is about <b>'+vols+' volumes</b>'+(vols>=10?', roughly '+Math.round(vols*45/60)+' hours of reading.':'.')+'</p>':'<p>'+(done.length?'':'Mark series ✅ Completed on My Inkdex and they count here.')+'</p>')+(done.length?cov(done):''));
 if(topG[0])S.push('<span class="k">Your top genre</span><h2 style="font-size:clamp(34px,10vw,54px)">'+E(topG[0])+'</h2><p>'+(GV[topG[0]]||'You know what you like.')+'</p>'+(topG[1]?'<p>Runners-up: '+E(topG.slice(1,3).join(' and '))+'</p>':''));
 if(fav)S.push('<span class="k">Your highest rated</span>'+cov([fav[0]])+'<h2>'+E(D[fav[0]].t)+'</h2><p style="font-size:30px;color:#ffd34d">'+'★'.repeat(fav[1])+'</p>');
 if(dy.played||em.played||hl.best)S.push('<span class="k">Game stats</span><h2>You played</h2>'+(dy.played?'<p>🎯 <b>'+dy.played+'</b> daily games, <b>'+(dy.won||0)+'</b> wins, best streak <b>'+(dy.best||0)+'</b></p>':'')+(em.played?'<p>😀 <b>'+em.played+'</b> emoji puzzles, <b>'+(em.won||0)+'</b> solved</p>':'')+(hl.best?'<p>⬆️ Higher or Lower best: <b>'+hl.best+'</b></p>':''));
 if(hero&&HERO[hero])S.push('<span class="k">Your manga hero type</span><div class="big">'+HERO[hero][0]+'</div><h2>'+HERO[hero][1]+'</h2>');
}
S.push('<span class="k">That\\'s a wrap</span><h2>See you in '+(Y+1)+' 📚</h2><p>Set your '+(Y+1)+' reading goal on My Inkdex, and share your Wrapped with friends.</p>');
let k=0;$('#wrS').innerHTML='<div class="dots">'+S.map(()=>'<i></i>').join('')+'</div>'+S.map((h,i)=>'<div class="sl" style="background:'+BG[i%BG.length]+'" aria-hidden="true">'+h+'</div>').join('')+'<div class="tap">Tap or use ← → to move</div>';
const go=n=>{k=(n+S.length)%S.length;document.querySelectorAll('.wrs .sl').forEach((s,i)=>{s.classList.toggle('on',i===k);s.setAttribute('aria-hidden',i!==k)});document.querySelectorAll('.wrs .dots i').forEach((d,i)=>d.classList.toggle('on',i<=k))};
$('#wrS').addEventListener('click',e=>{const r=$('#wrS').getBoundingClientRect();go(k+(e.clientX-r.left<r.width/3?-1:1))});
$('#wrS').addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(k+1);if(e.key==='ArrowLeft')go(k-1)});go(0);
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
$('#wrImg').onclick=async()=>{const c=$('#wrC'),x=c.getContext('2d'),W=1080,H=1920;const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#d93216');g.addColorStop(1,'#2a0c3e');x.fillStyle=g;x.fillRect(0,0,W,H);
 try{await document.fonts.load('80px "Dela Gothic One"')}catch(e){}x.fillStyle='#fff';x.textAlign='center';x.font='60px "Dela Gothic One","Arial Black",sans-serif';x.fillText('MY '+Y,W/2,170);{let fs=96;x.font=fs+'px "Dela Gothic One","Arial Black",sans-serif';while(x.measureText('MANGA WRAPPED').width>W-100){fs-=4;x.font=fs+'px "Dela Gothic One","Arial Black",sans-serif'}x.fillText('MANGA WRAPPED',W/2,280)}
 const ids=(done.length?done:pool).slice(0,3);const w=280,gap=30,ox=(W-(ids.length*w+(ids.length-1)*gap))/2;for(let i=0;i<ids.length;i++){const im=await img('../covers/'+D[ids[i]].s+'.svg');if(im)x.drawImage(im,ox+i*(w+gap),360,w,w*1.5);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(ox+i*(w+gap),360,w,w*1.5)}
 const rows=[[added.length||ent.length,'series on my shelf'],[done.length,'series finished'],[vols,'volumes read'],[topG[0]||'—','top genre'],[fav?D[fav[0]].t:'—','highest rated'],[hero&&HERO[hero]?HERO[hero][0]+' '+HERO[hero][1]:'—','hero type'],[dy.best||0,'best daily streak']].filter(r=>r[0]&&r[0]!=='—').slice(0,6);
 let y=ids.length?900:420;for(const [v,l] of rows){x.font='bold 30px system-ui,sans-serif';x.fillStyle='rgba(255,255,255,.75)';x.fillText(l.toUpperCase(),W/2,y);let fs=74;x.font=fs+'px "Dela Gothic One","Arial Black",sans-serif';while(x.measureText(String(v)).width>W-120&&fs>30){fs-=4;x.font=fs+'px "Dela Gothic One","Arial Black",sans-serif'}x.fillStyle='#fff';x.fillText(String(v),W/2,y+80);y+=150}
 x.font='bold 34px system-ui,sans-serif';x.fillText('Get yours free: inkdexmanga.github.io/wrapped',W/2,H-70);
 c.toBlob(async b=>{const f=new File([b],'manga-wrapped-'+Y+'.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f],title:'My Manga Wrapped'});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')}
})()</script>`;
  return page({ title: 'Manga Wrapped: Your Year in Manga | Inkdex', desc: 'See your year in manga: series you added and finished, your top genre, highest-rated series, game stats and hero type. Free, no account, and share it as an image.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Manga Wrapped', url, applicationCategory: 'EntertainmentApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] });
};
