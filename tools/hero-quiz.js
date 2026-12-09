// "Which manga hero are you?" personality quiz with a shareable result card.
// Results link back with #r=<type> so a shared link shows the friend's result first.
module.exports = ({ OFF, page, esc, SITE }) => {
  const rel = '../', url = SITE + 'hero-quiz/';
  const T = {
    dreamer: { e: '🔥', n: 'The Unstoppable Dreamer', c: '#d93216', d: "You chase huge dreams and drag everyone along with you. People follow you because you never give up, even when it's hopeless.", like: ['Monkey D. Luffy (One Piece)', 'Naruto Uzumaki (Naruto)', 'Izuku Midoriya (My Hero Academia)'], read: ['One Piece', 'Naruto', 'My Hero Academia'] },
    strategist: { e: '🧠', n: 'The Mastermind', c: '#3a3aa8', d: 'You win before the fight even starts. Calm, clever and always three steps ahead, you trust your brain over your fists.', like: ['Light Yagami (Death Note)', 'Senku Ishigami (Dr. Stone)', 'Kaguya Shinomiya (Kaguya-sama)'], read: ['Death Note', 'Dr. Stone', 'Kaguya-sama: Love Is War'] },
    swordsman: { e: '⚔️', n: 'The Lone Swordsman', c: '#2b2b2b', d: "You walk your own path and train harder than anyone. Quiet, intense and stubborn, you'd rather carry the weight alone.", like: ['Guts (Berserk)', 'Miyamoto Musashi (Vagabond)', 'Manji (Blade of the Immortal)'], read: ['Berserk', 'Vagabond', 'Blade of the Immortal'] },
    protector: { e: '🛡️', n: 'The Kind Protector', c: '#1f7a55', d: "Your heart is your superpower. You're gentle until someone you love is in danger, and then nothing can stop you.", like: ['Tanjiro Kamado (Demon Slayer)', 'Frieren (Frieren)', 'Tohru Honda (Fruits Basket)'], read: ['Demon Slayer', "Frieren: Beyond Journey's End", 'Fruits Basket'] },
    wildcard: { e: '🃏', n: 'The Chaotic Wildcard', c: '#9b2fc9', d: "Nobody can predict you, including you. You live for the moment, break every rule, and somehow it works out.", like: ['Denji (Chainsaw Man)', 'Gintoki Sakata (Gintama)', 'Okarun (Dandadan)'], read: ['Chainsaw Man', 'Gintama', 'Dandadan'] },
    teammate: { e: '🏐', n: 'The Clutch Teammate', c: '#e07a00', d: "You're at your best with a team behind you. Competitive, loud and loyal, you shine brightest when the pressure is highest.", like: ['Shoyo Hinata (Haikyu!!)', 'Hanamichi Sakuragi (Slam Dunk)', 'Yoichi Isagi (Blue Lock)'], read: ['Haikyu!!', 'Slam Dunk', 'Blue Lock'] },
    rebel: { e: '🌑', n: 'The Dark Rebel', c: '#5a1a1a', d: "You fight the system and question everything. Freedom matters more to you than being liked, and you'll pay any price for it.", like: ['Eren Yeager (Attack on Titan)', 'Ken Kaneki (Tokyo Ghoul)', 'Yuji Itadori (Jujutsu Kaisen)'], read: ['Attack on Titan', 'Tokyo Ghoul', 'Jujutsu Kaisen'] },
    romantic: { e: '🌸', n: 'The Hopeless Romantic', c: '#d6336c', d: "You feel everything deeply. Loyal and warm, you believe the best stories are about the people we meet along the way.", like: ['Marin Kitagawa (My Dress-Up Darling)', 'Kyoko Hori (Horimiya)', 'Nana Komatsu (Nana)'], read: ['My Dress-Up Darling', 'Horimiya', 'Nana'] },
  };
  const bySlug = Object.fromEntries(OFF.map(m => [m.title, m.slug]));
  for (const k in T) T[k].read = T[k].read.map(t => { if (!bySlug[t]) throw new Error('hero-quiz: unknown series ' + t); return { t, s: bySlug[t] }; });
  const Q = [
    ['It\'s your day off. What are you doing?', [['A big adventure with friends', { dreamer: 2, teammate: 1 }], ['Following a perfect plan', { strategist: 2 }], ['Training. Always training.', { swordsman: 2, teammate: 1 }], ['No plans. Pure chaos.', { wildcard: 2 }]]],
    ['A friend is in trouble. You...', [['Charge in, no questions asked', { dreamer: 2, protector: 1 }], ['Work out who\'s really behind it', { strategist: 2, rebel: 1 }], ['Stay by their side, whatever it takes', { protector: 2, romantic: 1 }], ['Go after whoever hurt them, alone', { swordsman: 1, rebel: 2 }]]],
    ['Pick your weapon.', [['My fists and my dream', { dreamer: 2 }], ['A sword taller than me', { swordsman: 2 }], ['My brain', { strategist: 2 }], ['A chainsaw. Why not?', { wildcard: 2 }]]],
    ['What drives you most?', [['Being number one', { teammate: 2, dreamer: 1 }], ['Freedom, at any cost', { rebel: 2 }], ['Protecting the people I love', { protector: 2 }], ['Love, honestly', { romantic: 2 }]]],
    ['Where do you feel most alive?', [['On the open sea', { dreamer: 2 }], ['In a cozy café', { romantic: 2, protector: 1 }], ['In a packed stadium', { teammate: 2 }], ['In a ruined city at night', { rebel: 1, swordsman: 1 }]]],
    ['Your biggest flaw?', [['Way too reckless', { dreamer: 1, wildcard: 1 }], ['A little too proud', { strategist: 2 }], ['Stubborn to the bone', { swordsman: 1, rebel: 1 }], ['Too soft-hearted', { protector: 1, romantic: 1 }]]],
    ['What\'s your role in the squad?', [['The leader everyone follows', { dreamer: 2 }], ['The one with the plan', { strategist: 2 }], ['The clutch player', { teammate: 2 }], ['The one nobody can predict', { wildcard: 2 }]]],
    ['Pick your ending.', [['Everyone together, celebrating', { teammate: 1, protector: 1 }], ['The world changed, by me', { rebel: 2, strategist: 1 }], ['Walking into the sunset, alone', { swordsman: 2 }], ['A confession under cherry blossoms', { romantic: 2 }]]],
  ];
  const body = `<style>
.hq{max-width:640px;margin:0 auto}.hq h1{text-align:center}.hq .sub{text-align:center;opacity:.85;margin-top:-6px}
.hqbar{height:10px;border-radius:99px;background:var(--bg2,#eee);overflow:hidden;margin:14px 0}.hqbar i{display:block;height:100%;background:var(--red,#d93216);width:0;transition:width .3s}
.hqq{font-size:clamp(22px,5vw,28px);font-weight:900;text-align:center;margin:18px 0 14px}
.hqa{display:grid;gap:10px}.hqa button{font:inherit;font-weight:800;font-size:17px;text-align:left;padding:15px 18px;border:3px solid var(--edge,#111);border-radius:14px;background:var(--card,#fff);color:inherit;cursor:pointer;box-shadow:4px 4px 0 var(--edge,#111);transition:transform .12s}
.hqa button:hover{transform:translate(-2px,-2px)}.hqa button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--edge,#111)}
.hqr{text-align:center;border:4px solid var(--edge,#111);border-radius:22px;padding:22px;box-shadow:7px 7px 0 var(--edge,#111);color:#fff}.hqr .em{font-size:64px;display:block;animation:hqpop .6s}
.hqr h2{margin:6px 0;font-size:clamp(26px,6vw,36px)}.hqr p{margin:8px auto;max-width:480px}.hqr .like{font-size:15px;opacity:.95}
.hqrec{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}.hqrec a{text-decoration:none;color:inherit;font-weight:800;font-size:14px}.hqrec img{width:100%;height:auto;aspect-ratio:2/3;border:3px solid var(--edge,#111);border-radius:6px;display:block;margin-bottom:6px}
.hqb{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0}.hqb button,.hqb a{font:inherit;font-weight:900;font-size:16px;border:3px solid var(--edge,#111);border-radius:999px;padding:11px 20px;background:var(--red,#d93216);color:#fff;cursor:pointer;text-decoration:none}.hqb .alt{background:var(--bg,#fff);color:inherit}
.hqfr{background:#ffcc0033;border-radius:12px;padding:10px 14px;text-align:center;font-weight:700;margin-bottom:12px}
@keyframes hqpop{0%{transform:scale(.2) rotate(-20deg)}70%{transform:scale(1.2)}100%{transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.hqr .em{animation:none}}
#hqCv{display:none}
</style>
<div class="hq">
<p class="crumb"><a href="${rel}">Inkdex</a> / Hero quiz</p>
<h1 class="d">Which manga <span>hero</span> are you?</h1>
<p class="sub">8 quick questions. Find your hero type and the manga made for you.</p>
<div id="hqApp"></div>
<canvas id="hqCv" width="1080" height="1350"></canvas>
</div>
<script>(()=>{
const T=${JSON.stringify(T)},Q=${JSON.stringify(Q)};
const $=s=>document.querySelector(s),app=$('#hqApp');let i=0,sc={};
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ask(){const [q,as]=Q[i];app.innerHTML='<div class="hqbar"><i style="width:'+(i/Q.length*100)+'%"></i></div><p style="text-align:center;margin:0;font-weight:700;opacity:.7">Question '+(i+1)+' of '+Q.length+'</p><p class="hqq">'+E(q)+'</p><div class="hqa">'+as.map((a,k)=>'<button type="button" data-k="'+k+'">'+E(a[0])+'</button>').join('')+'</div>'}
app.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){const w=Q[i][1][+b.dataset.k][1];for(const t in w)sc[t]=(sc[t]||0)+w[t];i++;if(i<Q.length)ask();else{const top=Object.keys(T).sort((a,b)=>(sc[b]||0)-(sc[a]||0))[0];try{localStorage.setItem('inkdex.hero',top)}catch(_){}history.replaceState(null,'','#r='+top);show(top,false)}}
  if(e.target.id==='hqAgain'){i=0;sc={};history.replaceState(null,'',location.pathname);ask()}
  if(e.target.id==='hqShare')share(e.target);if(e.target.id==='hqImg')card()});
function show(k,friend){const t=T[k];app.innerHTML=(friend?'<p class="hqfr">Your friend got this result. What are you? 👇</p>':'')+'<div class="hqr" style="background:'+t.c+'"><span class="em">'+t.e+'</span><p style="margin:0;font-weight:700;opacity:.9">'+(friend?'They are':'You are')+'</p><h2 class="d">'+E(t.n)+'</h2><p>'+E(t.d)+'</p><p class="like"><b>Heroes like you:</b> '+t.like.map(E).join(' · ')+'</p></div>'+
  '<h2 class="d" style="text-align:center;margin-top:22px">Your manga</h2><div class="hqrec">'+t.read.map(r=>'<a href="../manga/'+r.s+'/"><img src="../covers/'+r.s+'.svg" alt="" width="200" height="300" loading="lazy">'+E(r.t)+'</a>').join('')+'</div>'+
  '<div class="hqb">'+(friend?'<button type="button" id="hqAgain">Take the quiz</button>':'<button type="button" id="hqShare">📤 Share my result</button><button type="button" class="alt" id="hqImg">🖼️ Save result image</button><button type="button" class="alt" id="hqAgain">Retake</button>')+'</div>'+
  '<p style="text-align:center"><a href="../daily/">🎯 Try today\\'s Guess the manga</a> · <a href="../higher-lower/">⬆️ Higher or Lower</a></p>'}
async function share(btn){const t=T[(location.hash.match(/r=(\\w+)/)||[])[1]];if(!t)return;const u=location.origin+location.pathname+location.hash,txt='I got '+t.e+' '+t.n+' on the Inkdex manga hero quiz! Which one are you?';
  try{if(navigator.share)await navigator.share({title:'Which manga hero are you?',text:txt,url:u});else{await navigator.clipboard.writeText(txt+' '+u);btn.textContent='✅ Copied!'}}catch(e){}}
const img=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
async function card(){const k=(location.hash.match(/r=(\\w+)/)||[])[1],t=T[k];if(!t)return;const c=$('#hqCv'),x=c.getContext('2d'),W=1080;
  x.fillStyle=t.c;x.fillRect(0,0,W,1350);x.fillStyle='rgba(0,0,0,.25)';for(let a=0;a<36;a++){x.beginPath();x.moveTo(W/2,420);x.arc(W/2,420,1600,a*Math.PI/18,a*Math.PI/18+Math.PI/36);x.fill()}
  try{await document.fonts.load('80px "Dela Gothic One"')}catch(e){}x.textAlign='center';x.fillStyle='#fff';x.font='700 44px system-ui,sans-serif';x.fillText('WHICH MANGA HERO ARE YOU?',W/2,110);
  x.font='170px system-ui';x.fillText(t.e,W/2,370);x.font='78px "Dela Gothic One","Arial Black",sans-serif';const words=t.n.toUpperCase().split(' ');const l1=words.slice(0,Math.ceil(words.length/2)).join(' '),l2=words.slice(Math.ceil(words.length/2)).join(' ');x.fillText(l1,W/2,510);x.fillText(l2,W/2,600);
  const hl='Heroes like me: '+t.like.map(s=>s.split(' (')[0]).join(', ');let fz=34;do{x.font='600 '+fz+'px system-ui,sans-serif';fz--}while(x.measureText(hl).width>W-80&&fz>18);x.fillText(hl,W/2,670);
  for(let j=0;j<3;j++){const im=await img('../covers/'+t.read[j].s+'.svg'),w=280,h=420,ox=W/2-w*1.5-30+j*(w+30);if(im)x.drawImage(im,ox,730,w,h);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(ox,730,w,h)}
  x.font='700 36px system-ui,sans-serif';x.fillText('Take the quiz: inkdexmanga.github.io/hero-quiz',W/2,1250);
  c.toBlob(async b=>{const f=new File([b],'my-manga-hero.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='my-manga-hero.png';a.click()},'image/png')}
const h=(location.hash.match(/r=(\\w+)/)||[])[1];if(h&&T[h]){let mine=null;try{mine=localStorage.getItem('inkdex.hero')}catch(_){}show(h,mine!==h)}else ask();
})()</script>`;
  return page({ title: 'Which Manga Hero Are You? Free Personality Quiz | Inkdex', desc: 'Take the 8-question quiz to find your manga hero type: Dreamer, Mastermind, Lone Swordsman, Protector and more, plus the manga made for you.', url, rel, body, jsonld: [
    { '@context': 'https://schema.org', '@type': 'Quiz', name: 'Which manga hero are you?', url, about: 'Manga', educationalLevel: 'Beginner' }] });
};
