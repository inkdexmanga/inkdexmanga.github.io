// Inkdex Daily: guess the manga. One puzzle a day for everyone, Wordle-style.
// Each wrong guess shows how close it was (year, genres, publisher, status) and
// unlocks the next clue. Streaks live in localStorage 'inkdex.daily'.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

module.exports = ({ OFF, page, esc, SITE, art, PUBNAME, root, write, NO_ANIME = new Set(), TRAILERS = {} }) => {
  const rel = '../', url = SITE + 'daily/';
  const h = s => crypto.createHash('sha1').update('inkdex-daily|' + s).digest('hex').slice(0, 10);
  // Cover with the title hidden; file names are hashed so they don't give the answer away.
  fs.rmSync(path.join(root, 'daily', 'a'), { recursive: true, force: true });
  const data = OFF.map(m => {
    const f = h(m.slug) + '.svg';
    const svg = art({ ...m, title: '? ? ?', author: '' }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/aria-label="[^"]*"/, 'aria-label="Mystery cover"');
    write(path.join(root, 'daily', 'a', f), svg);
    const words = m.title.split(/[\s:]+/).filter(w => w.length > 3).map(w => w.replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean);
    let blurb = m.blurb;
    words.forEach(w => { blurb = blurb.replace(new RegExp(w, 'gi'), '▇▇▇'); });
    return { t: m.title, s: m.slug, a: m.author, y: m.year, g: m.genres, st: m.status || 'Unknown', v: m.vols || 0, p: PUBNAME[m.pub] || 'Other', b: blurb, f, an: NO_ANIME.has(m.title) ? 0 : 1, yt: /^[\w-]{11}$/.test(TRAILERS[m.title] || '') ? TRAILERS[m.title] : '' };
  });
  const enc = Buffer.from(JSON.stringify(data)).toString('base64');
  const body = `<style>
.dy{max-width:640px;margin:0 auto}.dy h1{text-align:center;margin-bottom:4px}.dy .sub{text-align:center;margin:0 0 16px;opacity:.8}
.dclues{display:grid;gap:10px;margin:0 0 16px}.dclue{border:3px solid var(--edge,#111);border-radius:14px;padding:12px 14px;background:var(--card,#fff)}
.dclue b{display:block;font-size:13px;letter-spacing:.06em;text-transform:uppercase;opacity:.7;margin-bottom:2px}.dclue.lock{color:#5f5f5f;border-style:dashed}.dclue.lock b{opacity:1}
.dclue img{display:block;width:150px;max-width:50%;margin:6px auto 0;border:3px solid #111;border-radius:6px}
.dform{display:flex;gap:8px}.dform input{flex:1;min-width:0;font-size:17px;padding:12px 14px;border:3px solid var(--edge,#111);border-radius:12px;background:var(--bg,#fff);color:inherit}
.dform button,.dbtn{font-weight:900;font-size:16px;border:3px solid var(--edge,#111);border-radius:12px;padding:10px 18px;background:#d93216;color:#fff;cursor:pointer;text-decoration:none;display:inline-block}
.dbtn.alt{background:var(--bg,#fff);color:inherit}
.dsug{list-style:none;padding:0;margin:4px 0 0;border:2px solid var(--edge,#111);border-radius:12px;overflow:hidden;max-height:240px;overflow-y:auto;background:var(--card,#fff)}.dsug[hidden]{display:none}
.dsug li{padding:10px 14px;cursor:pointer;border-bottom:1px solid #0001}.dsug li:hover,.dsug li.on{background:#d9321622}
.dguesses{list-style:none;padding:0;margin:14px 0;display:grid;gap:8px}.dguesses li{border-radius:12px;padding:10px 12px;background:var(--bg2,#f3f0ea)}
.dguesses .nm{font-weight:900;display:block;margin-bottom:6px}.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{font-size:13px;font-weight:700;padding:4px 9px;border-radius:999px;background:#ccc;color:#111}
.chip.y{background:#2bb24c;color:#fff}.chip.m{background:#f5b400;color:#111}.chip.n{background:#9aa0a6;color:#fff}
.dend{text-align:center;border:3px solid var(--edge,#111);border-radius:18px;padding:18px;margin:16px 0;background:var(--card,#fff);box-shadow:5px 5px 0 var(--edge,#111)}.dend[hidden]{display:none}
.flip{width:130px;height:195px;margin:0 auto;perspective:800px}.flip>div{position:relative;width:100%;height:100%;transform-style:preserve-3d;animation:dflip 1s .3s ease-in-out forwards}
.flip img{position:absolute;inset:0;width:100%;height:100%;border:3px solid #111;border-radius:6px;backface-visibility:hidden;box-sizing:border-box}.flip .bk{transform:rotateY(180deg)}
@keyframes dflip{to{transform:rotateY(180deg)}}.dshake{animation:dshake .45s}@keyframes dshake{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.dconf{position:fixed;top:-12px;width:10px;height:14px;z-index:90;pointer-events:none;animation:dfall linear forwards}@keyframes dfall{to{transform:translateY(105vh) rotate(720deg)}}
.dbtn.yt{background:#ff0033}
@media(prefers-reduced-motion:reduce){.flip>div{animation:none;transform:rotateY(180deg)}.dshake,.dconf{animation:none;display:none}}.dend h2{margin:6px 0}.dbtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.dstats{display:flex;justify-content:center;gap:18px;margin:12px 0}.dstats div{text-align:center}.dstats b{display:block;font-size:26px;font-family:"Dela Gothic One","Arial Black",sans-serif}.dstats small{opacity:.75}
.dtries{text-align:center;font-weight:700;margin:6px 0 10px}.dmode{text-align:center;font-weight:900;color:#d93216}
</style>
<div class="dy">
<p class="crumb"><a href="${rel}">Inkdex</a> / Daily</p>
<h1 class="d">🎯 Guess the <span>manga</span></h1>
<p class="sub" id="dSub">A new mystery manga every day. 6 tries. Every miss gives you a new clue.</p>
<p class="dmode" id="dMode" hidden>Practice round (doesn't count for your streak)</p>
<div class="dclues" id="dClues"></div>
<p class="dtries" id="dTries"></p>
<div id="dPlay"><div class="dform"><input id="dIn" placeholder="Type a manga title…" autocomplete="off" aria-label="Your guess"><button id="dGo" type="button">Guess</button></div><ul class="dsug" id="dSug" hidden role="listbox"></ul>
<p style="text-align:center;margin:8px 0 0"><button class="dbtn alt" id="dSkip" type="button" style="font-size:14px;padding:6px 14px">Skip (show next clue)</button></p></div>
<ul class="dguesses" id="dGuesses"></ul>
<div class="dend" id="dEnd" hidden></div>
<details><summary>How to play</summary><p>Guess the mystery manga in 6 tries. After each guess you'll see how close you were:</p><ul><li><span class="chip y">green</span> matches the answer</li><li><span class="chip m">yellow</span> is close (a shared genre, or within 5 years)</li><li><span class="chip n">grey</span> doesn't match</li><li>⬆️ or ⬇️ on the year means the answer came out later or earlier</li></ul><p>Every wrong guess also unlocks a new clue. A new puzzle starts at midnight your time. All ${OFF.length} series are in the <a href="${rel}manga/">Inkdex guide</a>.</p></details>
</div>
<script>(()=>{
const D=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('${enc}'),c=>c.charCodeAt(0))));
const $=s=>document.querySelector(s),E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),MAX=6,K='inkdex.daily';
// Puzzle number from the local date; a seeded shuffle means no repeats for ${OFF.length} days.
const START=Date.UTC(2026,11,1),today=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-START)/864e5)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const order=(()=>{const r=rng(20261201),a=D.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a})();
const N=today(),num=N+1;
let S=(()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}})();S.dist=S.dist||[0,0,0,0,0,0,0];
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
let practice=false,ans,G;
function load(p){practice=p;$('#dMode').hidden=!p;
  if(p){ans=D[Math.floor(Math.random()*D.length)];G={g:[],done:false,won:false}}
  else{ans=D[order[((N%D.length)+D.length)%D.length]];if(!S.today||S.today.n!==N)S.today={n:N,g:[],done:false,won:false};G=S.today}
  $('#dSub').textContent=p?'Practice: a random mystery manga.':'Inkdex Daily #'+num+'. A new mystery manga every day. 6 tries.';render()}
const yr=g=>g.y===ans.y?['y','📅 '+g.y]:[Math.abs(g.y-ans.y)<=5?'m':'n','📅 '+g.y+(ans.y>g.y?' ⬆️':' ⬇️')];
function chips(g){const out=[yr(g)];const sh=g.g.filter(x=>ans.g.includes(x));
  g.g.forEach(x=>out.push([ans.g.includes(x)?'y':'n',x]));
  out.push([g.p===ans.p?'y':'n','🏢 '+g.p]);out.push([g.st===ans.st?'y':'n',g.st==='Finished'?'✅ Finished':g.st==='Ongoing'?'🔥 Ongoing':g.st]);
  if(g.v&&ans.v)out.push([g.v===ans.v?'y':Math.abs(g.v-ans.v)<=5?'m':'n','📚 '+g.v+' vol'+(g.v===ans.v?'':ans.v>g.v?' ⬆️':' ⬇️')]);
  if(sh.length&&sh.length<ans.g.length&&!out.some(c=>c[0]==='y'&&ans.g.includes(c[1])))out.push(['m','Close genre']);return out}
const CLUES=[()=>['Year and genre',E(ans.y+' · '+ans.g.join(', '))],()=>['The story',E(ans.b)],()=>['Publisher and length',E(ans.p+(ans.v?' · '+ans.v+' volumes':'')+' · '+(ans.st==='Finished'?'finished':ans.st.toLowerCase()))],
  ()=>['Cover art (title hidden)','<img src="a/'+ans.f+'" alt="Mystery cover" width="150" height="225">'],()=>['Author',E(ans.a)],()=>['Last chance','Starts with “'+E(ans.t[0])+'” and has '+ans.t.replace(/[^A-Za-z0-9]/g,'').length+' letters']];
function render(){const shown=G.done?CLUES.length:Math.min(CLUES.length,G.g.length+1);
  $('#dClues').innerHTML=CLUES.map((c,i)=>{if(i<shown){const [h,v]=c();return'<div class="dclue"><b>Clue '+(i+1)+': '+h+'</b>'+v+'</div>'}return'<div class="dclue lock"><b>Clue '+(i+1)+'</b>🔒 Unlocks after a wrong guess</div>'}).join('');
  $('#dGuesses').innerHTML=G.g.slice().reverse().map(t=>{if(t==='—')return'<li><span class="nm">⏭️ Skipped</span></li>';const g=D.find(x=>x.t===t);if(!g)return'';const win=g.t===ans.t;return'<li'+(win?' style="background:#2bb24c33"':'')+'><span class="nm">'+(win?'🎉 ':'❌ ')+E(g.t)+'</span>'+(win?'':'<span class="chips">'+chips(g).map(c=>'<span class="chip '+c[0]+'">'+E(c[1])+'</span>').join('')+'</span>')+'</li>'}).join('');
  $('#dTries').textContent=G.done?'':(MAX-G.g.length)+' guess'+(MAX-G.g.length===1?'':'es')+' left';$('#dPlay').hidden=G.done;
  const end=$('#dEnd');end.hidden=!G.done;if(G.done)end.innerHTML=endHTML()}
function grid(){return G.g.map(t=>t===ans.t?'🟩':t==='—'?'⬛':(()=>{const g=D.find(x=>x.t===t);return g&&chips(g).some(c=>c[0]!=='n')?'🟨':'🟥'})()).join('')}
function endHTML(){const st=practice?'':'<div class="dstats"><div><b>'+(S.played||0)+'</b><small>Played</small></div><div><b>'+(S.played?Math.round(100*(S.won||0)/S.played):0)+'%</b><small>Won</small></div><div><b>'+(S.streak||0)+'</b><small>Streak 🔥</small></div><div><b>'+(S.best||0)+'</b><small>Best</small></div></div>';
  const nx=new Date();nx.setHours(24,0,0,0);const hrs=Math.max(0,Math.ceil((nx-Date.now())/36e5));
  return'<div class="flip"><div><img src="a/'+ans.f+'" alt="" width="130" height="195"><img class="bk" src="../covers/'+ans.s+'.svg" alt="'+E(ans.t)+' cover" width="130" height="195"></div></div><h2 class="d">'+(G.won?'You got it! 🎉':'The answer was')+'</h2><p style="font-size:20px;font-weight:900;margin:0">'+E(ans.t)+'</p><p style="margin:4px 0">'+E(ans.a)+' · '+ans.y+'</p>'+st+'<p style="font-size:24px;margin:6px 0">'+grid()+'</p>'+
  '<div class="dbtns">'+(practice?'':'<button class="dbtn" id="dShare" type="button">📤 Share result</button>'+(G.won&&S.streak?'<a class="dbtn alt" target="_blank" rel="noopener" href="'+'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new?title='+encodeURIComponent('[Score] daily '+S.streak)+'&body='+encodeURIComponent('Posting my score to the Inkdex weekly leaderboard. Just press "Create" and the bot adds it in about a minute. Your GitHub username is shown on the board.')+'">🏆 Post streak</a>':''))+''+(ans.an?'<a class="dbtn yt" href="'+(ans.yt?'https://www.youtube.com/watch?v='+ans.yt:'https://www.youtube.com/results?search_query='+encodeURIComponent(ans.t+' anime official trailer'))+'" target="_blank" rel="noopener">▶ Watch the trailer</a>':'')+'<a class="dbtn alt" href="../manga/'+ans.s+'/">Where to read it →</a><button class="dbtn alt" id="dPrac" type="button">🎲 Practice round</button><a class="dbtn alt" href="../emoji/">😀 Emoji puzzle</a></div>'+(practice?'':'<p class="note" style="margin-top:12px">Next mystery manga in about '+hrs+' hour'+(hrs===1?'':'s')+'. Come back to keep your streak!</p>')}
function confetti(){const C=['#d93216','#ffcc00','#2bb24c','#3a86ff','#9b5de5','#ff7a00'];for(let i=0;i<70;i++){const d=document.createElement('i');d.className='dconf';d.style.left=Math.random()*100+'vw';d.style.background=C[i%C.length];d.style.animationDuration=(1.8+Math.random()*1.6)+'s';d.style.animationDelay=Math.random()*.5+'s';d.style.borderRadius=i%3?'2px':'50%';document.body.appendChild(d);setTimeout(()=>d.remove(),4200)}}
function finish(won){G.done=true;G.won=won;if(won)setTimeout(confetti,250);if(!practice){S.played=(S.played||0)+1;if(won){S.won=(S.won||0)+1;S.dist[G.g.length]=(S.dist[G.g.length]||0)+1;S.streak=S.lastWin===N-1?(S.streak||0)+1:1;S.lastWin=N;S.best=Math.max(S.best||0,S.streak)}else{S.streak=0;S.dist[0]++}save()}render()}
function guess(t){if(G.done)return;if(t!=='—'){const g=D.find(x=>x.t.toLowerCase()===t.toLowerCase());if(!g){toast('Pick a title from the list');return}if(G.g.includes(g.t)){toast('You already guessed that');return}t=g.t}
  G.g.push(t);$('#dIn').value='';$('#dSug').hidden=true;if(!practice)save();if(t===ans.t)finish(true);else if(G.g.length>=MAX)finish(false);else{render();const li=$('#dGuesses li');if(li){li.classList.add('dshake')}}}
function toast(t){const p=$('#dTries'),o=p.textContent;p.textContent=t;setTimeout(()=>{if(p.textContent===t)p.textContent=o},1600)}
// Autocomplete
const inp=$('#dIn'),sug=$('#dSug');let hi=0,list=[];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'');
inp.addEventListener('input',()=>{const q=norm(inp.value.trim());if(!q){sug.hidden=true;return}list=D.filter(x=>norm(x.t).includes(q)&&!G.g.includes(x.t)).sort((a,b)=>norm(a.t).indexOf(q)-norm(b.t).indexOf(q)).slice(0,8);hi=0;
  sug.innerHTML=list.map((x,i)=>'<li role="option" data-i="'+i+'"'+(i===0?' class="on"':'')+'>'+E(x.t)+'</li>').join('');sug.hidden=!list.length});
inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;[...sug.children].forEach((li,i)=>li.classList.toggle('on',i===hi))}else if(e.key==='Enter'){e.preventDefault();guess(!sug.hidden&&list[hi]?list[hi].t:inp.value.trim())}});
sug.addEventListener('mousedown',e=>{const li=e.target.closest('li');if(li){e.preventDefault();guess(list[+li.dataset.i].t)}});
$('#dGo').onclick=()=>guess(!sug.hidden&&list[hi]?list[hi].t:inp.value.trim());$('#dSkip').onclick=()=>guess('—');
document.addEventListener('click',async e=>{if(e.target.id==='dPrac')load(true);if(e.target.id==='dShare'){const txt='Inkdex Daily #'+num+' 🎯 '+(G.won?G.g.length:'X')+'/'+MAX+'\\n'+grid()+'\\n${url}';
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({text:txt});else{await navigator.clipboard.writeText(txt);e.target.textContent='✅ Copied! Paste it anywhere'}}catch(err){}}});
load(false);
})()</script>`;
  return page({ title: 'Guess the Manga: Daily Manga Quiz Game | Inkdex Daily', desc: `Can you guess today's mystery manga in 6 tries? A free daily manga guessing game with clues, streaks and shareable results. New puzzle every day.`, url, rel, body, jsonld: [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Daily: Guess the Manga', url, applicationCategory: 'GameApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] });
};
