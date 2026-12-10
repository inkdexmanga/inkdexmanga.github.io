// /taste-quiz/: "This or That" manga taste profile. 10 rounds of picking between two series builds
// genre weights and reading traits, then shows a profile, 10 picks and a shareable result.
module.exports = ({ OFF, page, esc, SITE, readersOf }) => {
  const rel = '../', url = SITE + 'taste-quiz/';
  const D = OFF.map(m => ({ i: m.id, t: m.title, s: m.slug, g: m.genres.map(x => x === 'Slice of Life' ? 'Slice of life' : x), y: m.year, st: m.status, v: m.vols || 0, r: readersOf(m), b: m.blurb }));
  const body = `<style>
.tq{max-width:760px;margin:0 auto;text-align:center}.tq .sub{opacity:.85}
.tqbar{height:10px;border:2px solid var(--edge,#111);border-radius:999px;overflow:hidden;margin:10px 0 4px}.tqbar i{display:block;height:100%;background:var(--red,#d93216);transition:width .3s}
.tqp{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;margin:14px 0}
.tqc{font:inherit;color:inherit;border:3px solid var(--edge,#111);border-radius:16px;padding:10px;background:var(--card,#fff);box-shadow:5px 5px 0 var(--edge,#111);cursor:pointer;transition:transform .15s}
.tqc:hover,.tqc:focus-visible{transform:translateY(-4px)}.tqc img{width:100%;height:auto;max-width:180px;aspect-ratio:2/3;border:2px solid #111;border-radius:6px;display:block;margin:0 auto 8px}.tqc b{display:block;line-height:1.2}.tqc small{display:block;opacity:.75;font-size:13px;margin-top:4px}
.tqor{font:900 18px system-ui,sans-serif;background:#111;color:#fff;border-radius:50%;width:44px;height:44px;display:grid;place-items:center}
.tqskip{font:inherit;font-weight:800;border:2px solid var(--edge,#111);border-radius:999px;padding:8px 16px;background:var(--bg,#fff);color:inherit;cursor:pointer}
.tqres{text-align:left}.tqg{list-style:none;padding:0;display:grid;gap:8px}.tqg li{display:grid;grid-template-columns:120px 1fr 44px;gap:10px;align-items:center;font-weight:800}
.tqg .b{height:16px;border-radius:8px;background:rgba(127,127,127,.2);overflow:hidden}.tqg .b i{display:block;height:100%;background:linear-gradient(90deg,#d93216,#f2a900)}
.tqtr{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}.tqtr li{border:2px solid var(--edge,#111);border-radius:999px;padding:6px 12px;font-weight:800;background:var(--card,#fff)}
.tqk{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:14px}.tqk a{text-decoration:none;color:inherit}.tqk img{width:100%;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:6px;display:block}.tqk b{display:block;font-size:14px;line-height:1.25;margin-top:6px}.tqk small{font-size:12px;opacity:.75}
.tqbtns{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.tqbtns button,.tqbtns a{font:inherit;font-weight:900;border:3px solid var(--edge,#111);border-radius:12px;padding:10px 14px;background:var(--red,#d93216);color:#fff;cursor:pointer;text-decoration:none}.tqbtns .alt{background:var(--bg,#fff);color:inherit}
@media(max-width:520px){.tqp{gap:6px}.tqc{padding:6px}.tqor{width:34px;height:34px;font-size:14px}.tqg li{grid-template-columns:96px 1fr 40px}}
</style>
<div class="tq">
<p class="crumb" style="text-align:left"><a href="${rel}">Inkdex</a> / Taste quiz</p>
<h1 class="d">This or <span>That</span>: your manga taste</h1>
<p class="sub">10 quick rounds. Pick the one you'd rather read (no need to have read it). Get your taste profile and 10 picks made for you.</p>
<div id="tqApp"></div>
</div>
<script>(()=>{const D=${JSON.stringify(D)},$=s=>document.querySelector(s),ROUNDS=10;
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const VIBES={dark:['Horror','Thriller','Psychological','Supernatural'],epic:['Adventure','Fantasy','Action','Historical'],funny:['Comedy','Slice of life','School'],feels:['Drama','Romance','Music'],mind:['Mystery','Thriller','Sci-fi','Psychological'],hype:['Sports','Drama']};
const pop=D.filter(m=>m.r>0).sort((a,b)=>b.r-a.r).slice(0,90),POOL=pop.length>=40?pop:D;
let round,W,picked,seen,pair,trait;
function start(){round=0;W={};picked=[];seen=new Set();trait={old:0,neu:0,long:0,short:0,fin:0,on:0};next()}
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function next(){if(round>=ROUNDS)return result();let a,b,k=0;do{a=rnd(POOL);b=rnd(POOL);k++}while(k<300&&(a===b||seen.has(a.i)||seen.has(b.i)||a.g[0]===b.g[0]||a.g.some(g=>b.g.includes(g))&&k<150));seen.add(a.i);seen.add(b.i);pair=[a,b];
 const c=m=>'<button type="button" class="tqc" data-i="'+m.i+'"><img src="../covers/'+m.s+'.svg" alt="" width="180" height="270"><b>'+E(m.t)+'</b><small>'+E(m.g.slice(0,2).join(' · '))+'</small></button>';
 $('#tqApp').innerHTML='<div class="tqbar" aria-hidden="true"><i style="width:'+(round/ROUNDS*100)+'%"></i></div><p style="font-weight:900;margin:0">Round '+(round+1)+' of '+ROUNDS+'</p><div class="tqp">'+c(a)+'<div class="tqor">OR</div>'+c(b)+'</div><button type="button" class="tqskip" id="tqSkip">Neither, skip →</button>'}
function choose(m,o){m.g.forEach((g,k)=>W[g]=(W[g]||0)+(3-k));o.g.forEach(g=>W[g]=(W[g]||0)-0.5);picked.push(m.i);
 if(m.y&&m.y<2005)trait.old++;else trait.neu++;if(m.v>=30||m.st==='Ongoing'&&m.v>=20)trait.long++;else if(m.v&&m.v<=15)trait.short++;m.st==='Finished'?trait.fin++:trait.on++}
$('#tqApp').addEventListener('click',e=>{const b=e.target.closest('.tqc');if(b){const m=pair.find(x=>x.i===b.dataset.i),o=pair.find(x=>x!==m);choose(m,o);round++;next();return}if(e.target.id==='tqSkip'){round++;next()}if(e.target.id==='tqAgain')start();if(e.target.id==='tqHome')useHome();if(e.target.id==='tqShare')share()});
let prof;
function result(){const tot=Object.values(W).filter(v=>v>0).reduce((a,v)=>a+v,0)||1,top=Object.entries(W).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const tr=[];if(trait.old>trait.neu+1)tr.push('📼 Classic lover');else if(trait.neu>trait.old+2)tr.push('🆕 Fresh hits fan');if(trait.long>trait.short)tr.push('🏔️ Long-haul reader');else if(trait.short>trait.long)tr.push('⚡ Quick-read fan');if(trait.fin>trait.on+1)tr.push('📦 Binge-to-the-end');else if(trait.on>trait.fin+1)tr.push('📅 Weekly chapter chaser');
 const vibe=Object.entries(VIBES).map(([k,gs])=>[k,gs.reduce((a,g)=>a+Math.max(0,W[g]||0),0)]).sort((a,b)=>b[1]-a[1])[0][0];
 const VN={dark:'🌑 Dark and intense',epic:'🗺️ Epic adventurer',funny:'😂 Here for the laughs',feels:'💧 In it for the feels',mind:'🧩 Mind-bender',hype:'🔥 Rivalry and hype'};tr.unshift(VN[vibe]);
 const recs=D.filter(m=>!picked.includes(m.i)).map(m=>({m,s:m.g.reduce((a,g,k)=>a+(W[g]||0)*(3-k),0)+Math.log10(m.r+10)*1.5+(trait.fin>trait.on&&m.st==='Finished'?2:0)+(trait.old>trait.neu&&m.y<2005?2:0)})).sort((a,b)=>b.s-a.s).slice(0,10).map(x=>x.m);
 prof={top,tr,vibe,recs};try{localStorage.setItem('inkdex.taste',JSON.stringify({top:top.map(x=>x[0]),tr,vibe,t:Date.now()}))}catch(e){}
 $('#tqApp').innerHTML='<div class="tqres"><h2 class="d">Your taste profile</h2>'+(top.length?'<ul class="tqg">'+top.map(([g,v])=>{const p=Math.round(v/tot*100);return'<li><span>'+E(g)+'</span><span class="b"><i style="width:'+p+'%"></i></span><span>'+p+'%</span></li>'}).join('')+'</ul>':'<p>You skipped a lot! Try again and pick a few.</p>')+'<ul class="tqtr">'+tr.map(t=>'<li>'+E(t)+'</li>').join('')+'</ul>'+
 '<div class="tqbtns"><button type="button" id="tqShare">📤 Share my taste</button><button type="button" class="alt" id="tqHome">🏠 Use for my home page picks</button><button type="button" class="alt" id="tqAgain">🔄 Play again</button></div>'+
 '<h2 class="d">10 manga picked for you</h2><ul class="tqk">'+recs.map(m=>'<li><a href="../manga/'+m.s+'/"><img src="../covers/'+m.s+'.svg" alt="" width="130" height="195" loading="lazy"><b>'+E(m.t)+'</b><small>'+E(m.g.slice(0,2).join(' · '))+'</small></a></li>').join('')+'</ul></div>'}
function useHome(){const g=prof.top.slice(0,4).map(x=>x[0]);try{const p=JSON.parse(localStorage.getItem('inkdex.prefs')||'null')||{len:'any',fin:false,read:[]};p.genres=g;p.vibe=prof.vibe;p.read=p.read||[];localStorage.setItem('inkdex.prefs',JSON.stringify(p))}catch(e){}$('#tqHome').textContent='✓ Saved! Your home page "For you" row uses it now'}
async function share(){const txt='My manga taste: '+prof.top.slice(0,3).map(x=>x[0]).join(', ')+' · '+prof.tr.join(' · ')+'\\nWhat\\'s yours? ${url}';try{if(navigator.share){await navigator.share({text:txt});return}}catch(e){return}try{await navigator.clipboard.writeText(txt);$('#tqShare').textContent='Copied!'}catch(e){prompt('Copy this:',txt)}}
start()})()</script>`;
  return page({ title: 'Manga Taste Quiz: This or That | Find Manga You\'ll Love | Inkdex', desc: 'Play 10 rounds of manga This or That and get your taste profile: top genres, reader traits and 10 manga recommendations picked for you. Free.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Manga Taste Quiz', url, applicationCategory: 'EntertainmentApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] });
};
