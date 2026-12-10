// /bingo/: monthly manga bingo. Everyone gets the same 5x5 card each month (seeded by month), the middle is free.
// Tap a square when you've done it; get 5 in a row for a bingo. Progress is saved per month.
const PROMPTS = [
  'Read a sports manga', 'Read a finished series', 'Start a series with 50+ volumes', 'Read a one-volume manga', 'Read a manga older than you',
  'Read a 2020s manga', 'Read a horror manga', 'Read a romance manga', 'Read a manga with no anime', 'Finish a whole series',
  'Read a friend\'s pick', 'Read a manga by a woman', 'Read a webtoon', 'Read a manga set in history', 'Read a sci-fi manga',
  'Reread an old favorite', 'Borrow manga from a library', 'Read 3 volumes in one day', 'Read an animal-led manga', 'Read a manga about food',
  'Read a manga about music', 'Read a slice-of-life manga', 'Read a manga after its anime', 'Try a brand-new genre', 'Read a mystery manga',
  'Win the daily Guess the Manga', 'Solve an emoji puzzle', 'Score 5+ in Higher or Lower', 'Rate 3 series with stars', 'Read a roulette pick',
  'Add 5 series to My Inkdex', 'Make a tier list', 'Read a female-led manga', 'Read a manga set in school', 'Read a fantasy manga',
  'Read a 20+ volume manga', 'Read an 80s or 90s manga', 'Read a comedy manga', 'Vote for Manga of the Month', 'Read a villain-led manga',
];
module.exports = ({ page, esc, SITE }) => {
  const rel = '../', url = SITE + 'bingo/';
  const body = `<style>
.bg{max-width:620px;margin:0 auto;text-align:center}.bg .sub{opacity:.85}
.bgc{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:14px 0;border:4px solid var(--edge);border-radius:16px;padding:8px;background:var(--card);box-shadow:6px 6px 0 var(--edge)}
.bgh{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:0 12px;font:900 clamp(22px,7vw,36px) "Dela Gothic One","Arial Black",sans-serif;color:var(--red)}
.bgs{aspect-ratio:1;font:700 clamp(9px,2.5vw,13px)/1.15 system-ui,sans-serif;border:2px solid var(--edge);border-radius:10px;background:var(--bg);color:inherit;cursor:pointer;padding:4px;display:grid;place-items:center;position:relative;overflow:hidden;hyphens:auto}
.bgs.on{background:#f2a900;color:#111}.bgs.on::after{content:"";position:absolute;inset:10%;border:3px solid rgba(217,50,22,.45);border-radius:50%;transform:rotate(-12deg);z-index:0}.bgs span{position:relative;z-index:1}
.bgs.free{background:var(--red);color:#fff;font-size:clamp(12px,3.4vw,16px)}.bgs.win{box-shadow:0 0 0 3px #1f8a4c inset}
.bgst{font-weight:900;font-size:18px;min-height:1.5em}.bgb{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.bgb button{font:inherit;font-weight:900;border:3px solid var(--edge);border-radius:12px;padding:10px 14px;background:var(--red);color:#fff;cursor:pointer}.bgb .alt{background:var(--bg);color:inherit}
.bgs.pop{animation:bgp .35s}@keyframes bgp{50%{transform:scale(1.12)}}@media(prefers-reduced-motion:reduce){.bgs.pop{animation:none}}
</style>
<div class="bg">
<p class="crumb" style="text-align:left"><a href="${rel}">Inkdex</a> / Manga bingo</p>
<h1 class="d">Manga <span>bingo</span></h1>
<p class="sub" id="bgSub">A new card every month. Tap a square when you've done it. Get 5 in a row for BINGO, or fill the whole card for a blackout!</p>
<div class="bgh" aria-hidden="true"><span>B</span><span>I</span><span>N</span><span>G</span><span>O</span></div>
<div class="bgc" id="bgC" role="grid" aria-label="Bingo card"></div>
<p class="bgst" id="bgSt" aria-live="polite"></p>
<div class="bgb"><button type="button" id="bgImg">🖼️ Save my card</button><button type="button" class="alt" id="bgShare">📤 Share</button></div>
<p class="note" style="margin-top:14px">Honor system: it's just for fun. Need ideas for a square? Try the <a href="${rel}roulette/">roulette</a>, <a href="${rel}short-manga/">short manga</a> or <a href="${rel}taste-quiz/">taste quiz</a>.</p>
<canvas id="bgCv" width="1080" height="1350" hidden></canvas>
</div>
<script>(()=>{const P=${JSON.stringify(PROMPTS)},$=s=>document.querySelector(s),K='inkdex.bingo';
const now=new Date(),mk=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0'),MN=now.toLocaleDateString('en-US',{month:'long',year:'numeric'});
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const r=rng(+mk.replace('-','')),idx=P.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
const cells=idx.slice(0,24);cells.splice(12,0,-1);
let st={};try{st=JSON.parse(localStorage.getItem(K))||{}}catch(e){}st[mk]=st[mk]||[];const on=new Set(st[mk]);on.add(12);
const save=()=>{st[mk]=[...on].filter(i=>i!==12);try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
$('#bgSub').innerHTML='Your <b>'+MN+'</b> card. Everyone gets the same card this month. Tap a square when you\\'ve done it: 5 in a row is BINGO!';
const LINES=[];for(let i=0;i<5;i++){LINES.push([0,1,2,3,4].map(j=>i*5+j));LINES.push([0,1,2,3,4].map(j=>j*5+i))}LINES.push([0,6,12,18,24],[4,8,12,16,20]);
let prevB=-1;
function draw(pop){const wins=LINES.filter(l=>l.every(i=>on.has(i))),winSet=new Set(wins.flat());
 $('#bgC').innerHTML=cells.map((c,i)=>'<button type="button" role="gridcell" class="bgs'+(c<0?' free':'')+(on.has(i)&&c>=0?' on':'')+(winSet.has(i)?' win':'')+(pop===i?' pop':'')+'" data-i="'+i+'" aria-pressed="'+on.has(i)+'"><span>'+(c<0?'⭐ FREE':P[c])+'</span></button>').join('');
 const n=on.size-1,b=wins.length;$('#bgSt').textContent=on.size===25?'🏆 BLACKOUT! You filled the whole card!':b?'🎉 BINGO'+(b>1?' ×'+b:'')+'! '+n+'/24 squares':n+'/24 squares done';
 if(prevB>=0&&b>prevB&&!matchMedia('(prefers-reduced-motion: reduce)').matches)confetti();prevB=b}
$('#bgC').addEventListener('click',e=>{const b=e.target.closest('.bgs');if(!b)return;const i=+b.dataset.i;if(i===12)return;on.has(i)?on.delete(i):on.add(i);save();draw(i)});
function confetti(){for(let k=0;k<60;k++){const d=document.createElement('i');d.textContent=['🎉','⭐','📚','✨'][k%4];d.style.cssText='position:fixed;z-index:9999;left:'+Math.random()*100+'vw;top:-30px;font-size:'+(16+Math.random()*16)+'px;pointer-events:none;font-style:normal';document.body.appendChild(d);d.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY('+(innerHeight+60)+'px) rotate('+(Math.random()*720-360)+'deg)'}],{duration:1600+Math.random()*1400,easing:'ease-in'}).onfinish=()=>d.remove()}}
draw();
$('#bgShare').onclick=async()=>{const g=[0,1,2,3,4].map(r=>[0,1,2,3,4].map(c=>on.has(r*5+c)?'🟨':'⬜').join('')).join('\\n');const t='My Inkdex manga bingo, '+MN+': '+(on.size-1)+'/24\\n'+g+'\\n${url}';try{if(navigator.share){await navigator.share({text:t});return}}catch(e){return}try{await navigator.clipboard.writeText(t);$('#bgShare').textContent='Copied!'}catch(e){prompt('Copy this:',t)}};
$('#bgImg').onclick=async()=>{const c=$('#bgCv'),x=c.getContext('2d'),W=1080;x.fillStyle='#111';x.fillRect(0,0,W,1350);try{await document.fonts.load('80px "Dela Gothic One"')}catch(e){}
 x.textAlign='center';x.fillStyle='#d93216';x.font='110px "Dela Gothic One","Arial Black",sans-serif';x.fillText('MANGA BINGO',W/2,150);x.fillStyle='#fff';x.font='bold 40px system-ui,sans-serif';x.fillText(MN+' · '+(on.size-1)+'/24',W/2,215);
 const sz=180,g=12,ox=(W-(5*sz+4*g))/2,oy=270;cells.forEach((cv,i)=>{const X=ox+(i%5)*(sz+g),Y=oy+Math.floor(i/5)*(sz+g);x.fillStyle=cv<0?'#d93216':on.has(i)?'#f2a900':'#2a2a2a';x.fillRect(X,Y,sz,sz);
  x.fillStyle=on.has(i)&&cv>=0?'#111':'#fff';x.font='bold 22px system-ui,sans-serif';const words=(cv<0?'⭐ FREE':P[cv]).split(' ');let line='',lines=[];for(const w of words){const t=line?line+' '+w:w;if(x.measureText(t).width>sz-20){lines.push(line);line=w}else line=t}lines.push(line);lines.forEach((l,k)=>x.fillText(l,X+sz/2,Y+sz/2-(lines.length-1)*13+k*26+8))});
 x.fillStyle='#fff';x.font='bold 34px system-ui,sans-serif';x.fillText('Play free: inkdexmanga.github.io/bingo',W/2,1300);
 c.toBlob(async b=>{const f=new File([b],'manga-bingo.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')}})()</script>`;
  return page({ title: 'Manga Bingo: A New Reading Challenge Card Every Month | Inkdex', desc: 'Free monthly manga bingo card. Read a sports manga, finish a series, try a one-shot and more. Get 5 in a row, then share your card.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Manga Bingo', url, applicationCategory: 'EntertainmentApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] });
};
