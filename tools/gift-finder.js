// /gift-finder/: answer 4 quick questions about the person, get manga gift picks with store links.
// Age suitability is hand-picked: KIDS are fine for about 8-12, MATURE are for adults only (gore, sexual content, heavy themes).
const KIDS = ['Yotsuba&!', 'Doraemon', "Chi's Sweet Home", 'Cardcaptor Sakura', 'Dragon Ball', 'Haikyu!!', 'Dr. Stone', 'Witch Hat Atelier', 'Kuroko\'s Basketball', 'Captain Tsubasa', 'Yu-Gi-Oh!', 'Cells at Work!', 'Sailor Moon', 'Spy x Family', 'Laid-Back Camp', 'Barakamon', 'Magic Knight Rayearth', 'Detective Conan', 'Hikaru no Go', 'One Piece', 'Naruto', 'Slam Dunk', 'Azumanga Daioh', 'Eyeshield 21', 'Silver Spoon', 'Bocchi the Rock!', 'Mashle', 'Ao Ashi', 'Blue Giant', 'Nausicaä of the Valley of the Wind', 'Space Brothers', 'From Far Away'];
const MATURE = ['Berserk', 'Chainsaw Man', 'Oyasumi Punpun', 'Uzumaki', 'Tokyo Ghoul', 'Gantz', 'I Am a Hero', 'Gyo', 'Homunculus', 'Hellsing', 'Fire Punch', 'Kakegurui', 'Banana Fish', 'Dorohedoro', 'Parasyte', 'Claymore', 'Golden Kamuy', 'Lone Wolf and Cub', 'Blade of the Immortal', 'Akame ga Kill!', 'Sweet Home', 'Alice in Borderland', 'Hell\'s Paradise', 'Ajin: Demi-Human', 'Inuyashiki', 'My Dress-Up Darling', 'Grand Blue', 'Vagabond', 'Akira', 'Ghost in the Shell', 'Fist of the North Star', 'Kaiji', 'Solanin', 'Nana', 'Paradise Kiss', 'Battle Angel Alita', 'Monster', '20th Century Boys', 'Made in Abyss', 'Zom 100: Bucket List of the Dead', 'Beastars', 'Lookism', 'Neon Genesis Evangelion', 'Vinland Saga', 'Attack on Titan', 'Jujutsu Kaisen', 'Dandadan', 'Gachiakuta', 'Kagurabachi'];
module.exports = ({ OFF, page, esc, SITE, CONFIG, readersOf, NO_ANIME }) => {
  const rel = '../', url = SITE + 'gift-finder/';
  const known = new Set(OFF.map(m => m.title));
  for (const t of [...KIDS, ...MATURE]) if (!known.has(t)) throw new Error('gift-finder: unknown title ' + t);
  const D = OFF.map(m => ({ t: m.title, s: m.slug, g: m.genres.map(x => x.toLowerCase()), st: m.status, v: m.vols || 0, a: KIDS.includes(m.title) ? 0 : MATURE.includes(m.title) ? 2 : 1, r: readersOf(m), an: !NO_ANIME.has(m.title), b: m.blurb }));
  const body = `<style>
.gf{max-width:760px;margin:0 auto}.gf .sub{opacity:.85}
.gfq{border:3px solid var(--edge,#111);border-radius:18px;padding:18px;background:var(--card,#fff);box-shadow:5px 5px 0 var(--edge,#111);margin:16px 0}
.gfq h2{margin:0 0 4px}.gfq .n{font-weight:900;opacity:.7;font-size:14px}
.gfo{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px}
.gfo button{font:inherit;font-weight:800;text-align:left;border:3px solid var(--edge,#111);border-radius:14px;padding:12px;background:var(--bg,#fff);color:inherit;cursor:pointer;line-height:1.3}
.gfo button span{display:block;font-size:26px;margin-bottom:4px}.gfo button small{display:block;font-weight:500;opacity:.8;font-size:13px}
.gfo button[aria-pressed=true]{background:#111;color:#fff}.gfo button:hover{transform:translateY(-2px)}
.gfgo{font:inherit;font-weight:900;font-size:18px;border:3px solid var(--edge,#111);border-radius:14px;padding:14px 22px;background:var(--red,#d93216);color:#fff;cursor:pointer;width:100%}
.gfr{list-style:none;padding:0;display:grid;gap:14px}.gfr li{display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;border:3px solid var(--edge,#111);border-radius:16px;padding:12px;background:var(--card,#fff)}
.gfr img{width:96px;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:6px;display:block}.gfr h3{margin:0 0 4px;font-size:19px}.gfr p{margin:4px 0 8px;font-size:15px}
.gfr .why{font-weight:800;font-size:14px;color:#1f7a45}.gfr .tag{display:inline-block;font-size:12px;font-weight:800;border:2px solid currentColor;border-radius:999px;padding:1px 8px;margin-right:4px}
.gfb{display:flex;gap:8px;flex-wrap:wrap}.gfb a{font-weight:900;font-size:14px;text-decoration:none;border:2px solid var(--edge,#111);border-radius:10px;padding:8px 12px}.gfb a.buy{background:#f2a900;color:#111}
.gfx{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.gfx button{font:inherit;font-weight:800;border:3px solid var(--edge,#111);border-radius:12px;padding:10px 14px;background:var(--bg,#fff);color:inherit;cursor:pointer}
</style>
<div class="gf">
<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}gifts/">Gift guide</a> / Gift finder</p>
<h1 class="d">🎁 Manga gift <span>finder</span></h1>
<p class="sub">Not sure what to get them? Answer 4 quick questions and get gift picks that fit their age, taste and your budget.</p>
<div id="gfQs"></div>
<button type="button" class="gfgo" id="gfGo">🎁 Show my gift picks</button>
<div id="gfOut" aria-live="polite"></div>
<p class="note" style="margin-top:20px">Age guides are Inkdex's own picks, not official ratings: check the age rating on the back of the book. Prices and availability change. As an Amazon Associate, Inkdex earns from qualifying purchases at no extra cost to you.</p>
<p><a href="${rel}gifts/">🎄 See the full 2026 gift guide</a> · <a href="${rel}taste-quiz/">🧭 Find your own taste</a></p>
</div>
<script>(()=>{const D=${JSON.stringify(D)},TAG=${JSON.stringify(CONFIG.amazonTag)},$=s=>document.querySelector(s);
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const Q=[
 {k:'age',h:'Who is it for?',o:[['kid','🧒','A kid','About 8 to 12'],['teen','🧑','A teen','About 13 to 17'],['adult','🧔','An adult','18 and up']]},
 {k:'exp',h:'Do they read manga already?',o:[['new','🌱','Not yet','Maybe they watch anime'],['some','📚','A little','Read a few series'],['fan','🔥','Big fan','Has a shelf full']]},
 {k:'like',h:'What do they love?',multi:1,o:[['action','⚔️','Action','Fights, heroes'],['fantasy','🐉','Fantasy','Magic, quests'],['comedy','😂','Funny stuff','Laughs'],['romance','💕','Romance','Love stories'],['sports','🏀','Sports','Teams, rivals'],['horror','👻','Spooky','Horror, thrillers'],['mystery','🔍','Mystery','Puzzles, twists'],['slice of life','☕','Cozy','Calm, heartwarming'],['sci-fi','🚀','Sci-fi','Space, robots']]},
 {k:'budget',h:"What's your budget?",o:[['low','💵','Under $15','One volume 1'],['mid','💰','$15 to $50','A starter set (vols 1 to 3)'],['high','💎','$50+','A box set or deluxe edition']]}];
const A={like:[]};
$('#gfQs').innerHTML=Q.map((q,i)=>'<div class="gfq" data-k="'+q.k+'"><span class="n">'+(i+1)+' of '+Q.length+(q.multi?' · pick any':'')+'</span><h2 class="d">'+q.h+'</h2><div class="gfo">'+q.o.map(o=>'<button type="button" data-v="'+o[0]+'" aria-pressed="false"><span aria-hidden="true">'+o[1]+'</span>'+o[2]+'<small>'+o[3]+'</small></button>').join('')+'</div></div>').join('');
$('#gfQs').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const box=b.closest('.gfq'),k=box.dataset.k,q=Q.find(x=>x.k===k);
 if(q.multi){const i=A.like.indexOf(b.dataset.v);i<0?A.like.push(b.dataset.v):A.like.splice(i,1);b.setAttribute('aria-pressed',i<0)}
 else{A[k]=b.dataset.v;box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));const nx=box.nextElementSibling;if(nx&&nx.classList.contains('gfq')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)nx.scrollIntoView({behavior:'smooth',block:'center'})}});
const amz=q=>'https://www.amazon.com/s?k='+encodeURIComponent(q)+'&tag='+encodeURIComponent(TAG);
function picks(seen){const maxA=A.age==='kid'?0:A.age==='teen'?1:2,likes=A.like.length?A.like:['action','comedy','fantasy'];
 let c=D.filter(m=>m.a<=maxA&&!seen.has(m.s)).map(m=>{let sc=m.g.filter(g=>likes.includes(g)).length*10+Math.log10(m.r+10)*2;
  if(A.exp==='new'){if(m.an)sc+=4;sc+=Math.log10(m.r+10)*2}if(A.exp==='fan')sc-=Math.log10(m.r+10)*2.5;
  if(A.budget==='high'&&m.st==='Finished')sc+=5;if(A.budget==='high'&&m.st!=='Finished')sc-=4;sc+=Math.random()*3;return{m,sc}});
 c=c.filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc);const out=[];for(let r=0;out.length<6&&r<6;r++)for(const g of likes){const x=c.find(x=>!out.includes(x)&&x.m.g.includes(g));if(x&&out.length<6)out.push(x)}for(const x of c){if(out.length>=6)break;if(!out.includes(x))out.push(x)}return out.map(x=>x.m)}
function item(m){const likes=m.g.filter(g=>A.like.includes(g));const why=likes.length?'Matches: '+likes.join(', '):(A.exp==='new'&&m.an?'Easy start: it has an anime':'A crowd favorite');
 const gift=A.budget==='low'?[m.t+' volume 1','🛒 Volume 1 on Amazon']:A.budget==='mid'?[m.t+' manga volumes 1 2 3','🛒 Volumes 1 to 3 on Amazon']:m.st==='Finished'?[m.t+' manga box set','🛒 Box set on Amazon']:[m.t+' manga deluxe edition','🛒 Deluxe editions on Amazon'];
 return'<li><a href="../manga/'+m.s+'/"><img src="../covers/'+m.s+'.svg" alt="" width="96" height="144" loading="lazy"></a><div><h3 class="d"><a href="../manga/'+m.s+'/">'+E(m.t)+'</a></h3><span class="tag">'+(m.a===0?'All ages':m.a===1?'Teen+':'18+')+'</span><span class="tag">'+(m.st==='Finished'?'Complete'+(m.v?' in '+m.v+' vols':''):'Ongoing')+'</span><p>'+E(m.b)+'</p><div class="why">✓ '+E(why)+'</div><div class="gfb" style="margin-top:8px"><a class="buy" href="'+amz(gift[0])+'" target="_blank" rel="sponsored noopener">'+gift[1]+'</a><a href="../manga/'+m.s+'/">More info</a></div></div></li>'}
let seen=new Set();
function show(more){if(!A.age||!A.budget){const miss=!A.age?'age':'budget';const el=document.querySelector('.gfq[data-k='+miss+']');el.scrollIntoView({behavior:'smooth',block:'center'});el.animate&&el.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:300});return}
 if(!more)seen=new Set();const p=picks(seen);p.forEach(m=>seen.add(m.s));
 $('#gfOut').innerHTML='<h2 class="d">Your gift picks</h2>'+(p.length?'<ul class="gfr">'+p.map(item).join('')+'</ul>':'<p>No more picks with those answers. Try picking more things they love.</p>')+'<div class="gfx"><button type="button" id="gfMore">🔄 Show different picks</button><button type="button" id="gfShare">📤 Send these to someone</button></div><p class="note">Tip: '+(A.exp==='fan'?'big fans may already own the hits, so these lean toward hidden gems.':A.age==='kid'?'all of these are picked to be fine for younger readers.':'volume 1 is always a safe first gift; they can keep going if they love it.')+'</p>';
 $('#gfMore').onclick=()=>show(true);$('#gfShare').onclick=async()=>{const txt='Manga gift ideas from Inkdex: '+p.map(m=>m.t).join(', ')+'\\n${url}';try{if(navigator.share){await navigator.share({text:txt});return}}catch(e){return}try{await navigator.clipboard.writeText(txt);$('#gfShare').textContent='Copied!'}catch(e){prompt('Copy this:',txt)}};
 if(!more)$('#gfOut').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
$('#gfGo').onclick=()=>show(false)})()</script>`;
  return page({ title: 'Manga Gift Finder: Find the Perfect Manga Gift in 30 Seconds | Inkdex', desc: 'Free manga gift finder. Answer 4 quick questions about age, taste and budget and get manga gift ideas: volume 1 picks, starter sets and box sets for kids, teens and adults.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Manga Gift Finder', url, applicationCategory: 'LifestyleApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] });
};
