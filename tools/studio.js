// Builds /studio/: Inkdex Studio, an in-browser comic maker. Draw in panel layouts, add speech
// bubbles, captions and sound effects, then export pages ready for Creator Corner.
// Everything runs and saves in the visitor's own browser (IndexedDB). Called from build-pages.js.
module.exports = function studioPage({ page, SITE, SUBMIT }) {
  const body = `<p class="crumb"><a href="../">Inkdex</a> / <a href="../creators/">Creator Corner</a> / Studio</p>
<h1 class="d">Inkdex Studio</h1>
<p class="lede">Make your own comic right here: pick a panel layout, draw, add speech bubbles and sound effects, then export your pages and post them on <a href="../creators/">Creator Corner</a>. Free, no sign-up. Your work saves in this browser automatically.</p>
<div id="st" class="st">
  <div class="st-top">
    <input id="stTitle" class="st-title" maxlength="60" aria-label="Comic title" value="My comic">
    <select id="stFormat" aria-label="Page format"><option value="manga">Manga pages</option><option value="strip">Vertical scroll (long strip)</option></select>
    <button type="button" class="st-b st-ai" id="stAIBtn">✨ AI story → manga</button>
    <button type="button" class="st-b" id="stNew">🆕 New</button>
    <button type="button" class="st-b st-go" id="stExport">⬇ Export pages</button>
    <a class="st-b" id="stSubmit" href="${SUBMIT}" target="_blank" rel="noopener">📤 Post on Creator Corner</a>
  </div>
  <div class="st-tools" role="toolbar" aria-label="Tools">
    <span class="st-grp">
      <button type="button" class="st-t on" data-tool="pen" title="Pen (P)">✒️<small>Pen</small></button>
      <button type="button" class="st-t" data-tool="marker" title="Marker (M)">🖍️<small>Marker</small></button>
      <button type="button" class="st-t" data-tool="tone" title="Screentone dots (T)">░<small>Tone</small></button>
      <button type="button" class="st-t" data-tool="fill" title="Fill (F)">🪣<small>Fill</small></button>
      <button type="button" class="st-t" data-tool="eraser" title="Eraser (E)">🩹<small>Eraser</small></button>
      <button type="button" class="st-t" data-tool="select" title="Move bubbles (V)">👆<small>Move</small></button>
      <button type="button" class="st-t" data-tool="hand" title="Scroll the page (H)">✋<small>Scroll</small></button>
    </span>
    <span class="st-grp">
      <button type="button" class="st-t st-tai" data-tool="ai" title="AI art: tap a panel and describe it">✨<small>AI art</small></button>
      <button type="button" class="st-t" id="stImg" title="Add a picture or a photo of your sketch">🖼️<small>Image</small></button>
      <input type="file" id="stFile" accept="image/*" hidden>
    </span>
    <span class="st-grp">
      <button type="button" class="st-t" data-add="speech" title="Speech bubble">💬<small>Speech</small></button>
      <button type="button" class="st-t" data-add="thought" title="Thought bubble">💭<small>Thought</small></button>
      <button type="button" class="st-t" data-add="shout" title="Shout bubble">💥<small>Shout</small></button>
      <button type="button" class="st-t" data-add="caption" title="Caption box">▭<small>Caption</small></button>
      <button type="button" class="st-t" data-add="sfx" title="Sound effect">🔊<small>SFX</small></button>
    </span>
    <span class="st-grp st-colors" id="stColors"></span>
    <label class="st-size">Size <input type="range" id="stSize" min="1" max="60" value="6"></label>
    <span class="st-grp">
      <button type="button" class="st-t" id="stUndo" title="Undo (Ctrl+Z)">↶<small>Undo</small></button>
      <button type="button" class="st-t" id="stRedo" title="Redo (Ctrl+Y)">↷<small>Redo</small></button>
      <button type="button" class="st-t" id="stZoom" title="Zoom">🔍<small id="stZoomL">Fit</small></button>
    </span>
  </div>
  <p class="st-tip" id="stTip"></p>
  <div class="st-main">
    <div class="st-stage" id="stStage"><div class="st-paper" id="stPaper"><canvas id="cvArt"></canvas><canvas id="cvTop"></canvas><div id="stSel" class="st-sel" hidden><i class="h-res" title="Resize"></i><i class="h-tail" title="Drag the tail"></i></div></div></div>
    <aside class="st-side">
      <div class="st-card" id="stEdit" hidden>
        <b>Selected <span id="stKind"></span></b>
        <textarea id="stText" rows="3" placeholder="Type the words…"></textarea>
        <div class="st-row"><button type="button" class="st-b" id="stDel">🗑 Delete</button><button type="button" class="st-b" id="stFront">⬆ Front</button></div>
      </div>
      <div class="st-card">
        <b>Panel layout</b>
        <div class="st-lays" id="stLays"></div>
        <label class="st-chk"><input type="checkbox" id="stClip" checked> Keep art inside panels</label>
      </div>
      <div class="st-card">
        <b>Pages</b> <small class="st-hint">Page 1 is your cover</small>
        <div class="st-pages" id="stPages"></div>
        <div class="st-row"><button type="button" class="st-b" id="stAdd">＋ Page</button><button type="button" class="st-b" id="stDup">⧉ Copy</button><button type="button" class="st-b" id="stRm">🗑</button></div>
        <div class="st-row"><button type="button" class="st-b" id="stUp">↑ Move</button><button type="button" class="st-b" id="stDown">↓ Move</button><button type="button" class="st-b" id="stClear">Clear</button></div>
      </div>
      <p class="st-msg" id="stMsg" role="status" aria-live="polite"></p>
    </aside>
  </div>
</div>
<dialog id="stStart" class="st-dlg"><h2 class="d">What do you want to make?</h2><p data-challenge hidden style="margin:0 0 10px;padding:8px 12px;border-radius:10px;background:#ffcc0033;font-size:14px">🏆 <b>This week's challenge:</b> <span data-c-title></span>. <a href="../creators/#challenge">Details</a></p><div class="st-choices">
<button type="button" data-start="ai"><b>✨ Turn my story into a manga</b><span>Write your idea. AI designs the characters and draws every page. You can change anything after.</span></button>
<button type="button" data-start="draw"><b>✏️ Draw it myself</b><span>Blank pages with panels ready to draw in, plus bubbles and sound effects.</span></button>
<button type="button" data-start="keep" id="stKeep"><b>📂 Keep working on my comic</b><span>Pick up where you left off.</span></button></div>
<p class="note">New here? Draw with your finger, a mouse or a stylus. Pinch with two fingers to zoom. Everything saves in this browser by itself.</p></dialog>
<dialog id="stAI" class="st-dlg"><form method="dialog" id="stAIForm"><h2 class="d">✨ AI story → manga</h2>
<label>Your story<textarea id="aiStory" rows="6" maxlength="2500" required placeholder="A shy girl finds a talking cat in the school garden. The cat says it is a fallen star and needs her help to get home before sunrise…"></textarea></label>
<label>Your characters (optional, one per line)<textarea id="aiChars" rows="3" maxlength="800" placeholder="Mina: 15-year-old girl, short black hair, big round glasses, school uniform&#10;Kip: small white cat with a star-shaped mark on its forehead"></textarea></label>
<div class="st-row2"><label>Art style<select id="aiStyle"><option value="manga">Black &amp; white manga</option><option value="webtoon">Full-color webtoon</option><option value="chibi">Cute chibi</option><option value="dark">Dark &amp; gritty</option><option value="shojo">Sparkly shojo</option></select></label>
<label>Pages<select id="aiPages"><option>2</option><option>3</option><option selected>4</option><option>5</option><option>6</option><option>8</option></select></label></div>
<p class="note">Your story and character descriptions are sent to <a href="https://pollinations.ai" target="_blank" rel="noopener">Pollinations.ai</a>, a free AI service, to write the script and draw the pictures. Don't include real names or personal info. Characters have to be your own: no characters from existing anime, games or movies. This replaces the comic that's open now, so export it first if you want to keep it.</p>
<div class="st-prog" id="aiProg" hidden><div><i id="aiBar"></i></div><p id="aiStep">Starting…</p></div>
<div class="st-row"><button type="submit" class="st-b st-go" id="aiGo" value="go">✨ Make my manga</button><button type="button" class="st-b" id="aiCancel">Cancel</button></div></form></dialog>
<dialog id="stAIArt" class="st-dlg"><form method="dialog"><h2 class="d">✨ AI art for this panel</h2>
<label>Describe the picture<textarea id="aiPrompt" rows="3" maxlength="400" placeholder="Mina looks up at a falling star over the school roof, night sky"></textarea></label>
<label>Style<select id="aiArtStyle"><option value="manga">Black &amp; white manga</option><option value="webtoon">Full-color webtoon</option><option value="chibi">Cute chibi</option><option value="dark">Dark &amp; gritty</option><option value="shojo">Sparkly shojo</option></select></label>
<p class="note">Sent to Pollinations.ai, a free AI service. It can take up to a minute. Original characters only.</p>
<div class="st-prog" id="aiArtProg" hidden><div><i class="run"></i></div><p>Drawing…</p></div>
<div class="st-row"><button type="submit" class="st-b st-go" value="go" id="aiArtGo">✨ Draw it</button><button type="button" class="st-b" onclick="this.closest('dialog').close()">Cancel</button></div></form></dialog>
<div class="box" style="margin-top:26px"><h2 class="d" style="margin-top:0">From Studio to Creator Corner</h2>
<ol class="lede" style="margin:0;padding-left:22px"><li>Make a cover (page 1) and at least 4 story pages: draw them yourself, or tap <b>✨ AI story → manga</b> and let AI draw a first version you can change.</li><li>Tap <b>Export pages</b>. Each page downloads as a 900-pixel-wide PNG, which meets the size rule.</li><li>Tap <b>Post on Creator Corner</b>, fill in the form and drag your exported pages into it, cover first. If AI helped, pick <b>"Yes, AI helped"</b> in the form.</li><li>The bot checks it in a few minutes. Once a person approves it, your comic goes live on Inkdex.</li></ol>
<p class="note">Only post work you made yourself, and follow the <a href="../creators/#rules">Creator Corner rules</a>. Your drawings stay in this browser until you export them: clearing your browser data deletes them, so export often.</p></div>
<link href="https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap" rel="stylesheet">
<style>
.st{border:3px solid #111;border-radius:16px;background:var(--bg2);overflow:hidden;margin-top:14px}
.st-top{display:flex;flex-wrap:wrap;gap:8px;padding:10px;border-bottom:2px solid #1114;align-items:center}
.st-title{flex:1 1 180px;font:900 18px 'Zen Kaku Gothic New',system-ui,sans-serif;padding:8px 10px;border-radius:9px;border:2px solid #8885;background:var(--bg);color:inherit}
.st select{font:600 14px system-ui,sans-serif;padding:8px;border-radius:9px;border:2px solid #8885;background:var(--bg);color:inherit}
.st-b{font:700 14px system-ui,sans-serif;padding:8px 12px;border-radius:999px;border:2px solid currentColor;background:none;color:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.st-go{background:#e8381b;border-color:#e8381b;color:#fff}
.st-tools{display:flex;gap:10px;padding:8px 10px;overflow-x:auto;border-bottom:2px solid #1114;align-items:center;scrollbar-width:thin}
.st-grp{display:flex;gap:4px;flex:none;align-items:center}
.st-t{flex:none;width:52px;height:52px;border-radius:12px;border:2px solid transparent;background:var(--bg);color:inherit;font-size:20px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;padding:0}
.st-t small{font:700 10px system-ui,sans-serif;margin-top:4px;opacity:.8}
.st-t.on{border-color:#e8381b;background:#e8381b22}
.st-colors{gap:5px}.st-c{width:28px;height:28px;border-radius:50%;border:2px solid #8886;cursor:pointer;flex:none;padding:0}.st-c.on{outline:3px solid #e8381b;outline-offset:2px}
.st-colors input{width:32px;height:32px;border:0;padding:0;background:none;cursor:pointer}
.st-size{display:flex;align-items:center;gap:6px;font:700 13px system-ui,sans-serif;flex:none}.st-size input{width:100px}
.st-main{display:grid;grid-template-columns:1fr 270px;min-height:560px}
.st-stage{overflow:auto;background:repeating-conic-gradient(#8881 0 25%,transparent 0 50%) 0 0/20px 20px;padding:16px;display:flex;justify-content:center;align-items:flex-start;max-height:80vh}
.st-paper{position:relative;flex:none;box-shadow:0 6px 24px #0005;background:#fff}
.st-paper canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#cvTop{pointer-events:none}
.st-sel{position:absolute;border:2px dashed #2d6cff;pointer-events:none}
.st-sel i{position:absolute;width:22px;height:22px;border-radius:50%;background:#2d6cff;border:3px solid #fff;pointer-events:auto;cursor:pointer;touch-action:none;box-shadow:0 1px 4px #0006}
.st-sel .h-res{right:-12px;bottom:-12px;cursor:nwse-resize}
.st-sel .h-tail{background:#ff9f1c}
.st-side{border-left:2px solid #1114;padding:10px;display:flex;flex-direction:column;gap:10px;overflow:auto;max-height:80vh}
.st-card{background:var(--bg);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px}
.st-card[hidden]{display:none}.st-card b{font-size:14px}.st-hint{opacity:.7}
.st-card textarea{width:100%;box-sizing:border-box;font:700 16px 'Comic Neue',system-ui,sans-serif;padding:8px;border-radius:8px;border:2px solid #8885;background:var(--bg2);color:inherit;resize:vertical}
.st-row{display:flex;gap:6px;flex-wrap:wrap}.st-row .st-b{flex:1;justify-content:center;padding:7px 8px;font-size:13px}
.st-lays{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.st-lay{aspect-ratio:2/3;border:2px solid #8885;border-radius:6px;background:#fff;padding:3px;cursor:pointer;position:relative}
.st-lay.on{border-color:#e8381b;box-shadow:0 0 0 2px #e8381b}
.st-lay i{position:absolute;border:2px solid #111;background:#fff}
.st-chk{font:600 13px system-ui,sans-serif;display:flex;gap:6px;align-items:center}
.st-pages{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-height:300px;overflow:auto}
.st-pg{border:2px solid #8885;border-radius:6px;background:#fff;padding:0;cursor:pointer;position:relative;overflow:hidden}
.st-pg img{width:100%;display:block}
.st-pg span{position:absolute;left:3px;top:3px;background:#111;color:#fff;font:700 11px system-ui,sans-serif;border-radius:4px;padding:1px 5px}
.st-pg.on{border-color:#e8381b;box-shadow:0 0 0 2px #e8381b}
.st-msg{min-height:1.2em;font-weight:700;color:#e8381b;margin:0}
.st-ai{background:linear-gradient(90deg,#9b5de5,#e8381b);border-color:transparent;color:#fff}.st-tai.on{border-color:#9b5de5;background:#9b5de522}
.st-tip{margin:0;padding:6px 12px;font:600 13px system-ui,sans-serif;opacity:.8;border-bottom:2px solid #1114;min-height:1.3em}
.st-dlg{border:3px solid #111;border-radius:18px;padding:20px;max-width:560px;width:calc(100% - 24px);background:var(--bg,#fff);color:inherit;box-shadow:0 20px 60px #0008}.st-dlg::backdrop{background:#000a}
.st-dlg h2{margin:0 0 12px}.st-dlg label{display:block;font:700 14px system-ui,sans-serif;margin:10px 0}.st-dlg textarea,.st-dlg select{display:block;width:100%;box-sizing:border-box;margin-top:5px;font:500 15px system-ui,sans-serif;padding:9px;border-radius:9px;border:2px solid #8885;background:var(--bg2);color:inherit}
.st-row2{display:grid;grid-template-columns:2fr 1fr;gap:10px}.st-choices{display:grid;gap:10px}.st-choices button{text-align:left;border:2px solid #8886;border-radius:14px;background:var(--bg2);color:inherit;padding:14px;cursor:pointer;display:grid;gap:4px;font:15px system-ui,sans-serif}.st-choices button:hover{border-color:#e8381b}.st-choices button[hidden]{display:none}.st-choices b{font-size:17px}.st-choices span{opacity:.8}
.st-prog div{height:10px;border-radius:99px;background:#8883;overflow:hidden;margin-top:10px}.st-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#9b5de5,#e8381b);transition:width .4s}.st-prog i.run{width:40%;animation:stRun 1.2s infinite ease-in-out}@keyframes stRun{0%{margin-left:-40%}100%{margin-left:100%}}.st-prog p{margin:6px 0;font:700 14px system-ui,sans-serif}
@media(max-width:820px){.st-main{grid-template-columns:1fr}.st-side{border-left:0;border-top:2px solid #1114;max-height:none}.st-stage{max-height:68vh;padding:8px}.st-pages{grid-template-columns:repeat(5,1fr)}.st-lays{grid-template-columns:repeat(6,1fr)}}
</style>
<script>
(()=>{
const $=s=>document.querySelector(s);
const FMT={manga:{w:900,h:1350},strip:{w:900,h:2700}};
// Panel layouts as fractions of the page, inside a margin. Each panel is [x,y,w,h].
const LAYOUTS={
  manga:{full:[[0,0,1,1]],two:[[0,0,1,.5],[0,.5,1,.5]],three:[[0,0,1,1/3],[0,1/3,1,1/3],[0,2/3,1,1/3]],grid:[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],hero:[[0,0,1,.55],[0,.55,.5,.45],[.5,.55,.5,.45]],action:[[0,0,.6,.35],[.6,0,.4,.35],[0,.35,1,.3],[0,.65,.4,.35],[.4,.65,.6,.35]],tall:[[0,0,.5,1],[.5,0,.5,.5],[.5,.5,.5,.5]],cover:[[0,0,1,1]],blank:[]},
  strip:{full:[[0,0,1,1]],two:[[0,0,1,.45],[0,.55,1,.45]],three:[[0,0,1,.28],[0,.36,1,.28],[0,.72,1,.28]],four:[[0,0,1,.2],[0,.27,1,.2],[0,.54,1,.2],[0,.8,1,.2]],stagger:[[0,0,.7,.3],[.3,.36,.7,.3],[0,.72,1,.28]],blank:[]}
};
const COLORS=['#111111','#ffffff','#7a7a7a','#c8c8c8','#e8381b','#ff9f1c','#ffd400','#2bb24c','#2d6cff','#9b5de5','#ff6fa8','#8b5a2b'];
const M=36,G=18; // page margin and gutter in pixels
let P=null,cur=0,tool='pen',color='#111111',size=6,zoom=1,sel=-1,dirty=false;
const art=$('#cvArt'),top=$('#cvTop'),ax=art.getContext('2d'),tx=top.getContext('2d'),paper=$('#stPaper'),stage=$('#stStage');
const msg=t=>{$('#stMsg').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('#stMsg').textContent='',4000)};
// ---------- storage (IndexedDB) ----------
const db=new Promise((res,rej)=>{const r=indexedDB.open('inkdex-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const idb=(mode,fn)=>db.then(d=>new Promise((res,rej)=>{const t=d.transaction('kv',mode),s=t.objectStore('kv'),q=fn(s);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)}));
const toBlob=c=>new Promise(r=>c.toBlob(r,'image/png'));
const blobImg=b=>new Promise(r=>{if(!b)return r(null);const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{r(i);setTimeout(()=>URL.revokeObjectURL(u),1000)};i.onerror=()=>r(null);i.src=u});
let saveT=0;
const save=()=>{dirty=true;clearTimeout(saveT);saveT=setTimeout(saveNow,600)};
async function saveNow(){if(!P)return;P.pages[cur].art=await toBlob(art);P.pages[cur].thumb=await thumb(cur);try{await idb('readwrite',s=>s.put(P,'project'));dirty=false}catch(e){msg('Could not save in this browser: '+e.message)}renderPages()}
addEventListener('beforeunload',e=>{if(dirty){saveNow();e.preventDefault()}});
// ---------- project ----------
const newPage=(lay)=>({layout:lay||'hero',clip:true,objs:[],art:null,thumb:null});
const fresh=()=>({title:'My comic',format:'manga',pages:[{...newPage('cover'),objs:[{k:'sfx',x:.12,y:.08,w:.76,h:.16,t:'MY COMIC',tx:.5,ty:.3}]},newPage('hero'),newPage('action'),newPage('grid'),newPage('three')]});
const dim=()=>FMT[P.format];
const rects=pg=>{const {w,h}=dim(),L=(LAYOUTS[P.format][pg.layout]||[]),iw=w-2*M,ih=h-2*M;return L.map(([x,y,ww,hh])=>{const X=M+x*iw+(x>0?G/2:0),Y=M+y*ih+(y>0?G/2:0),W=ww*iw-(x>0?G/2:0)-(x+ww<.999?G/2:0),H=hh*ih-(y>0?G/2:0)-(y+hh<.999?G/2:0);return [X,Y,W,H]})};
// ---------- rendering ----------
function sizeCanvas(){const {w,h}=dim();for(const c of [art,top]){c.width=w;c.height=h}fit()}
function fit(){if(!P)return;const {w,h}=dim();const avail=stage.clientWidth-32;const base=Math.min(avail,w);const scale=base/w*zoom;paper.style.width=w*scale+'px';paper.style.height=h*scale+'px';$('#stZoomL').textContent=zoom>1.05?zoom.toFixed(1).replace('.0','')+'×':'Fit';placeSel()}
addEventListener('resize',fit);
const FONT={speech:"700 30px 'Comic Neue',system-ui,sans-serif",thought:"700 30px 'Comic Neue',system-ui,sans-serif",shout:"56px Bangers,Impact,sans-serif",caption:"700 26px 'Comic Neue',system-ui,sans-serif",sfx:"120px Bangers,Impact,sans-serif"};
function wrap(c,text,maxW){const out=[];for(const para of String(text).split('\\n')){let line='';for(const word of para.split(/\\s+/)){const t=line?line+' '+word:word;if(c.measureText(t).width>maxW&&line){out.push(line);line=word}else line=t}out.push(line)}return out}
function drawObj(c,o,W,H){
  const x=o.x*W,y=o.y*H,w=o.w*W,h=o.h*H,cx=x+w/2,cy=y+h/2,tx_=o.tx*W,ty_=o.ty*H;
  c.save();c.lineWidth=4;c.strokeStyle='#111';c.fillStyle='#fff';c.lineJoin='round';
  if(o.k==='speech'){const a=Math.atan2(ty_-cy,tx_-cx),sp=.22;const ex=a=>[cx+Math.cos(a)*w/2,cy+Math.sin(a)*h/2];const [x1,y1]=ex(a-sp),[x2,y2]=ex(a+sp);c.beginPath();c.ellipse(cx,cy,w/2,h/2,0,a+sp,a-sp+Math.PI*2);c.lineTo(tx_,ty_);c.closePath();c.fill();c.stroke()}
  else if(o.k==='thought'){c.beginPath();const n=12;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;c.moveTo(cx+Math.cos(a)*w/2+Math.min(w,h)*.14,cy+Math.sin(a)*h/2);c.arc(cx+Math.cos(a)*w/2,cy+Math.sin(a)*h/2,Math.min(w,h)*.14,0,Math.PI*2)}c.fill();c.stroke();c.beginPath();c.ellipse(cx,cy,w/2,h/2,0,0,Math.PI*2);c.fill();for(let i=1;i<=3;i++){const f=.55+i*.15,r=Math.min(w,h)*(.09-i*.02);c.beginPath();c.arc(cx+(tx_-cx)*f,cy+(ty_-cy)*f,Math.max(4,r),0,Math.PI*2);c.fill();c.stroke()}}
  else if(o.k==='shout'){c.beginPath();const n=18;for(let i=0;i<=n*2;i++){const a=i/(n*2)*Math.PI*2,rr=i%2?.78:1.08;const px=cx+Math.cos(a)*w/2*rr,py=cy+Math.sin(a)*h/2*rr;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fillStyle='#fffbe0';c.fill();c.stroke();c.beginPath();const a=Math.atan2(ty_-cy,tx_-cx);c.moveTo(cx+Math.cos(a-.15)*w*.4,cy+Math.sin(a-.15)*h*.4);c.lineTo(tx_,ty_);c.lineTo(cx+Math.cos(a+.15)*w*.4,cy+Math.sin(a+.15)*h*.4);c.fill();c.stroke()}
  else if(o.k==='caption'){c.fillStyle='#fff7d6';c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h)}
  c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';
  if(o.k==='sfx'){let fs=Math.min(h*.9,180);c.font=FONT.sfx.replace('120px',fs+'px');while(c.measureText(o.t).width>w&&fs>16){fs-=4;c.font=FONT.sfx.replace('120px',fs+'px')}c.lineWidth=fs/7;c.strokeStyle='#fff';c.strokeText(o.t,cx,cy);c.lineWidth=fs/20;c.strokeStyle='#111';c.fillStyle=o.c||'#e8381b';c.fillText(o.t,cx,cy);c.strokeText(o.t,cx,cy)}
  else{c.font=FONT[o.k];const pad=o.k==='caption'?14:w*.16,lines=wrap(c,o.t,w-pad*2);const lh=parseInt(FONT[o.k].match(/(\\d+)px/)[1])*1.15;lines.forEach((l,i)=>c.fillText(l,cx,cy+(i-(lines.length-1)/2)*lh))}
  c.restore()}
function drawTop(c,pg,W,H){c.clearRect(0,0,W,H);const R=rects(pg);if(pg.clip&&R.length){c.save();c.fillStyle='#fff';c.beginPath();c.rect(0,0,W,H);R.forEach(([x,y,w,h])=>c.rect(x+w,y,-w,h));c.fill('evenodd');c.restore()}c.save();c.lineWidth=5;c.strokeStyle='#111';R.forEach(r=>c.strokeRect(...r));c.restore();pg.objs.forEach(o=>drawObj(c,o,W,H))}
const redrawTop=()=>{const {w,h}=dim();drawTop(tx,P.pages[cur],w,h);placeSel()};
async function loadPage(i){if(P&&P.pages[cur]&&dirty)await saveNow();cur=i;sel=-1;undo.length=0;redo.length=0;const {w,h}=dim();ax.clearRect(0,0,w,h);ax.fillStyle='#fff';ax.fillRect(0,0,w,h);const img=await blobImg(P.pages[i].art);if(img)ax.drawImage(img,0,0,w,h);$('#stClip').checked=P.pages[i].clip;redrawTop();renderLays();renderPages();showEdit()}
async function thumb(i){const pg=P.pages[i],{w,h}=dim(),c=document.createElement('canvas');c.width=150;c.height=150*h/w;const x=c.getContext('2d');x.scale(150/w,150/w);if(i===cur)x.drawImage(art,0,0);else{const im=await blobImg(pg.art);x.fillStyle='#fff';x.fillRect(0,0,w,h);if(im)x.drawImage(im,0,0)}const t=document.createElement('canvas');t.width=w;t.height=h;drawTop(t.getContext('2d'),pg,w,h);x.drawImage(t,0,0);return c.toDataURL('image/jpeg',.7)}
function renderPages(){$('#stPages').innerHTML=P.pages.map((p,i)=>'<button type="button" class="st-pg'+(i===cur?' on':'')+'" data-p="'+i+'" aria-label="Page '+(i+1)+'">'+(p.thumb?'<img src="'+p.thumb+'" alt="">':'<div style="aspect-ratio:'+dim().w+'/'+dim().h+'"></div>')+'<span>'+(i?i:'Cover')+'</span></button>').join('')}
function renderLays(){const L=LAYOUTS[P.format];$('#stLays').innerHTML=Object.keys(L).map(k=>'<button type="button" class="st-lay'+(P.pages[cur].layout===k?' on':'')+'" data-lay="'+k+'" title="'+k+'" style="aspect-ratio:'+dim().w+'/'+dim().h+'">'+L[k].map(([x,y,w,h])=>'<i style="left:calc('+x*100+'% + 3px);top:calc('+y*100+'% + 3px);width:calc('+w*100+'% - 8px);height:calc('+h*100+'% - 8px)"></i>').join('')+'</button>').join('')}
// ---------- undo ----------
const undo=[],redo=[];
// Snapshots copy the canvas instantly, then shrink to a PNG in the background.
const snap=()=>{const c=document.createElement('canvas');c.width=art.width;c.height=art.height;c.getContext('2d').drawImage(art,0,0);const s={art:c,objs:JSON.stringify(P.pages[cur].objs),layout:P.pages[cur].layout};toBlob(c).then(b=>{if(b)s.art=b});return s};
function pushUndo(){undo.push(snap());if(undo.length>25)undo.shift();redo.length=0}
async function restore(s){const {w,h}=dim();const im=s.art instanceof HTMLCanvasElement?s.art:await blobImg(s.art);ax.fillStyle='#fff';ax.fillRect(0,0,w,h);if(im)ax.drawImage(im,0,0);P.pages[cur].objs=JSON.parse(s.objs);P.pages[cur].layout=s.layout;sel=-1;redrawTop();renderLays();showEdit();save()}
$('#stUndo').onclick=()=>{if(!undo.length)return msg('Nothing to undo');redo.push(snap());restore(undo.pop())};
$('#stRedo').onclick=()=>{if(!redo.length)return;undo.push(snap());restore(redo.pop())};
// ---------- drawing ----------
const pos=e=>{const r=art.getBoundingClientRect(),{w,h}=dim();return [(e.clientX-r.left)/r.width*w,(e.clientY-r.top)/r.height*h]};
let toneP=null;const tone=()=>{if(toneP)return toneP;const c=document.createElement('canvas');c.width=c.height=10;const x=c.getContext('2d');x.fillStyle='#111';x.beginPath();x.arc(5,5,2.1,0,7);x.fill();return toneP=ax.createPattern(c,'repeat')};
let drawing=null;
function stroke(a,b,pr){ax.save();ax.lineCap=ax.lineJoin='round';const s=size*(tool==='pen'?(.35+pr*1.1):1);ax.lineWidth=tool==='eraser'?size*2.5:tool==='marker'?size*2:tool==='tone'?size*3:s;
  if(tool==='eraser'){ax.strokeStyle='#fff'}else if(tool==='marker'){ax.globalAlpha=.35;ax.strokeStyle=color}else if(tool==='tone'){ax.strokeStyle=tone()}else ax.strokeStyle=color;
  ax.beginPath();ax.moveTo(a[0],a[1]);ax.lineTo(b[0],b[1]);ax.stroke();ax.restore()}
function flood(px,py){const {w,h}=dim();px|=0;py|=0;const t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');x.drawImage(art,0,0);const pg=P.pages[cur];x.lineWidth=5;x.strokeStyle='#111';rects(pg).forEach(r=>x.strokeRect(...r));
  const src=x.getImageData(0,0,w,h).data,out=ax.getImageData(0,0,w,h),d=out.data,i0=(py*w+px)*4,r0=src[i0],g0=src[i0+1],b0=src[i0+2];
  const n=parseInt(color.slice(1),16),R=n>>16&255,Gc=n>>8&255,B=n&255;if(Math.abs(r0-R)+Math.abs(g0-Gc)+Math.abs(b0-B)<10)return;
  const seen=new Uint8Array(w*h),st=[px,py],tol=60;while(st.length){const yy=st.pop(),xx=st.pop();let x1=xx;const m=(X,Y)=>{const k=Y*w+X;if(seen[k])return false;const j=k*4;return Math.abs(src[j]-r0)+Math.abs(src[j+1]-g0)+Math.abs(src[j+2]-b0)<=tol};
    while(x1>0&&m(x1-1,yy))x1--;let up=false,dn=false;for(let X=x1;X<w&&m(X,yy);X++){const k=yy*w+X;seen[k]=1;d[k*4]=R;d[k*4+1]=Gc;d[k*4+2]=B;d[k*4+3]=255;
      if(yy>0){const u=m(X,yy-1);if(u&&!up){st.push(X,yy-1);up=true}else if(!u)up=false}if(yy<h-1){const v=m(X,yy+1);if(v&&!dn){st.push(X,yy+1);dn=true}else if(!v)dn=false}}}
  ax.putImageData(out,0,0)}
// ---------- bubbles: hit testing and moving ----------
const hit=(p)=>{const {w,h}=dim(),o=P.pages[cur].objs;for(let i=o.length-1;i>=0;i--){const b=o[i];if(p[0]>=b.x*w&&p[0]<=(b.x+b.w)*w&&p[1]>=b.y*h&&p[1]<=(b.y+b.h)*h)return i}return -1};
function placeSel(){const el=$('#stSel');if(!P||sel<0||!P.pages[cur].objs[sel]){el.hidden=true;return}const o=P.pages[cur].objs[sel];el.hidden=false;el.style.left=o.x*100+'%';el.style.top=o.y*100+'%';el.style.width=o.w*100+'%';el.style.height=o.h*100+'%';const t=el.querySelector('.h-tail');t.hidden=o.k==='caption'||o.k==='sfx';t.style.left='calc('+((o.tx-o.x)/o.w*100)+'% - 11px)';t.style.top='calc('+((o.ty-o.y)/o.h*100)+'% - 11px)'}
function showEdit(){const o=P.pages[cur].objs[sel];$('#stEdit').hidden=!o;if(o){$('#stKind').textContent={speech:'speech bubble',thought:'thought bubble',shout:'shout bubble',caption:'caption',sfx:'sound effect'}[o.k];$('#stText').value=o.t}}
$('#stText').addEventListener('input',e=>{const o=P.pages[cur].objs[sel];if(!o)return;o.t=e.target.value;redrawTop();save()});
$('#stDel').onclick=async()=>{if(sel<0)return;await pushUndo();P.pages[cur].objs.splice(sel,1);sel=-1;redrawTop();showEdit();save()};
$('#stFront').onclick=()=>{const o=P.pages[cur].objs;if(sel<0)return;o.push(o.splice(sel,1)[0]);sel=o.length-1;redrawTop();save()};
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=async()=>{await pushUndo();const k=b.dataset.add,{w,h}=dim(),ar=w/h;const sz={speech:[.42,.13],thought:[.42,.14],shout:[.46,.16],caption:[.5,.08],sfx:[.5,.12]}[k];const ww=sz[0],x0=0,hh=sz[1]*(P.format==='strip'?.5:1),x=Math.min(1-ww-.04,.5-ww/2+(P.pages[cur].objs.length%5)*.04),n=P.pages[cur].objs.length%5,y=(stage.scrollTop/(paper.offsetHeight||1))+.06+n*(P.format==='strip'?.06:.17);
  P.pages[cur].objs.push({k,x,y:Math.min(y,1-hh-.05),w:ww,h:hh,t:{speech:'Hey!',thought:'Hmm…',shout:'WHAT?!',caption:'Meanwhile…',sfx:'BOOM'}[k],tx:.5,ty:Math.min(y,1-hh-.05)+hh+.06});sel=P.pages[cur].objs.length-1;setTool('select');redrawTop();showEdit();save();$('#stText').focus();$('#stText').select()});
// Handles: resize and tail.
let hdrag=null;
$('#stSel').addEventListener('pointerdown',e=>{const k=e.target.classList.contains('h-res')?'res':e.target.classList.contains('h-tail')?'tail':null;if(!k)return;e.preventDefault();e.stopPropagation();pushUndo();hdrag={k,id:e.pointerId};e.target.setPointerCapture(e.pointerId)});
$('#stSel').addEventListener('pointermove',e=>{if(!hdrag)return;const [px,py]=pos(e),{w,h}=dim(),o=P.pages[cur].objs[sel];if(hdrag.k==='res'){o.w=Math.max(.08,px/w-o.x);o.h=Math.max(.03,py/h-o.y)}else{o.tx=px/w;o.ty=py/h}redrawTop()});
$('#stSel').addEventListener('pointerup',()=>{if(hdrag){hdrag=null;save()}});
// Main canvas pointer handling.
let pan=null,move=null;
const touches=new Map();let pinch=null;
const startPinch=()=>{const [a,b]=[...touches.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:zoom,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,sl:stage.scrollLeft,st:stage.scrollTop}};
art.addEventListener('pointerdown',async e=>{if(e.button>0)return;
  if(e.pointerType==='touch'){touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){if(drawing&&undo.length){restore(undo.pop())}drawing=null;move=null;startPinch();return}if(touches.size>2)return}
  const p=pos(e);art.setPointerCapture(e.pointerId);
  if(tool==='ai'){aiArtAt(p);return}
  if(tool==='hand'){pan={x:e.clientX,y:e.clientY,sl:stage.scrollLeft,st:stage.scrollTop};return}
  const hi=hit(p);
  if(tool==='select'||hi>=0&&tool!=='fill'&&e.pointerType!=='pen'&&hi===sel){sel=hi;showEdit();placeSel();if(hi>=0){await pushUndo();const o=P.pages[cur].objs[hi],{w,h}=dim();move={dx:p[0]/w-o.x,dy:p[1]/h-o.y,tdx:o.tx-o.x,tdy:o.ty-o.y}}return}
  if(tool==='fill'){await pushUndo();flood(p[0],p[1]);save();return}
  sel=-1;placeSel();showEdit();await pushUndo();drawing={last:p};stroke(p,[p[0]+.1,p[1]+.1],e.pressure||.5)});
art.addEventListener('pointermove',e=>{if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&touches.size===2){const [a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y);zoom=Math.max(1,Math.min(4,pinch.z*d/pinch.d));fit();stage.scrollLeft=pinch.sl-((a.x+b.x)/2-pinch.mx)+(zoom/pinch.z-1)*(pinch.sl+pinch.mx-stage.getBoundingClientRect().left);stage.scrollTop=pinch.st-((a.y+b.y)/2-pinch.my)+(zoom/pinch.z-1)*(pinch.st+pinch.my-stage.getBoundingClientRect().top);return}
  if(pan){stage.scrollLeft=pan.sl-(e.clientX-pan.x);stage.scrollTop=pan.st-(e.clientY-pan.y);return}
  if(move){const [px,py]=pos(e),{w,h}=dim(),o=P.pages[cur].objs[sel];o.x=px/w-move.dx;o.y=py/h-move.dy;o.tx=o.x+move.tdx;o.ty=o.y+move.tdy;redrawTop();return}
  if(!drawing)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const ev of evs){const p=pos(ev);stroke(drawing.last,p,ev.pressure||.5);drawing.last=p}});
const end=e=>{if(e&&touches.has(e.pointerId)){touches.delete(e.pointerId);if(touches.size<2&&pinch){pinch=null;return}}if(drawing||move)save();drawing=null;move=null;pan=null};
art.addEventListener('pointerup',end);art.addEventListener('pointercancel',end);
// ---------- tools UI ----------
const TIPS={pen:'✒️ Pen: draw lines. Pressing harder with a stylus makes thicker lines.',marker:'🖍️ Marker: see-through color for shading and highlights.',tone:'░ Tone: classic manga dot shading. Brush it over clothes, skies or shadows.',fill:'🪣 Fill: tap inside a closed shape to color it in.',eraser:'🩹 Eraser: rub out mistakes. Undo (↶) also works.',select:'👆 Move: drag bubbles around. Drag the blue dot to resize and the orange dot to aim the tail.',hand:'✋ Scroll: drag to move around when zoomed in. On a phone, two fingers also scroll and zoom.',ai:'✨ AI art: tap a panel, describe the picture, and AI draws it into that panel.'};
function setTool(t){tool=t;$('#stTip').textContent=TIPS[t]||'';document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));art.style.cursor=t==='hand'?'grab':t==='select'?'default':'crosshair'}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
$('#stColors').innerHTML=COLORS.map(c=>'<button type="button" class="st-c'+(c===color?' on':'')+'" data-c="'+c+'" style="background:'+c+'" aria-label="Color '+c+'"></button>').join('')+'<input type="color" id="stPick" value="#111111" aria-label="Pick any color">';
const setColor=c=>{color=c;document.querySelectorAll('.st-c').forEach(b=>b.classList.toggle('on',b.dataset.c===c));const o=P&&P.pages[cur].objs[sel];if(o&&o.k==='sfx'){o.c=c;redrawTop();save()}if(tool==='eraser'||tool==='select'||tool==='hand')setTool('pen')};
document.querySelectorAll('.st-c').forEach(b=>b.onclick=()=>setColor(b.dataset.c));$('#stPick').oninput=e=>setColor(e.target.value);
$('#stSize').oninput=e=>size=+e.target.value;
$('#stZoom').onclick=()=>{zoom=zoom<1.5?2:zoom<2.5?3:1;fit()};
addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();(e.shiftKey?$('#stRedo'):$('#stUndo')).click();return}if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();$('#stRedo').click();return}if((k==='delete'||k==='backspace')&&sel>=0){$('#stDel').click();return}const m={p:'pen',m:'marker',t:'tone',f:'fill',e:'eraser',v:'select',h:'hand'}[k];if(m&&!e.ctrlKey&&!e.metaKey)setTool(m)});
// ---------- layouts and pages ----------
$('#stLays').addEventListener('click',async e=>{const b=e.target.closest('[data-lay]');if(!b)return;await pushUndo();P.pages[cur].layout=b.dataset.lay;redrawTop();renderLays();save()});
$('#stClip').onchange=e=>{P.pages[cur].clip=e.target.checked;redrawTop();save()};
$('#stPages').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b&&+b.dataset.p!==cur)loadPage(+b.dataset.p)});
$('#stAdd').onclick=async()=>{await saveNow();P.pages.splice(cur+1,0,newPage(P.format==='strip'?'three':'hero'));await loadPage(cur+1);save()};
$('#stDup').onclick=async()=>{await saveNow();const c=P.pages[cur];P.pages.splice(cur+1,0,{...c,objs:JSON.parse(JSON.stringify(c.objs))});await loadPage(cur+1);save()};
$('#stRm').onclick=async()=>{if(P.pages.length<2)return msg('A comic needs at least one page');if(!confirm('Delete this page?'))return;P.pages.splice(cur,1);dirty=false;await loadPage(Math.max(0,cur-1));save()};
const mv=async d=>{const j=cur+d;if(j<0||j>=P.pages.length)return;await saveNow();[P.pages[cur],P.pages[j]]=[P.pages[j],P.pages[cur]];cur=j;renderPages();save()};
$('#stUp').onclick=()=>mv(-1);$('#stDown').onclick=()=>mv(1);
$('#stClear').onclick=async()=>{if(!confirm('Clear the drawing and bubbles on this page?'))return;await pushUndo();const {w,h}=dim();ax.fillStyle='#fff';ax.fillRect(0,0,w,h);P.pages[cur].objs=[];sel=-1;redrawTop();showEdit();save()};
$('#stTitle').oninput=e=>{P.title=e.target.value;save()};
$('#stFormat').onchange=async e=>{if(!confirm('Switch format? Pages keep their drawings but are resized to the new shape.')){e.target.value=P.format;return}await saveNow();const old=dim();P.format=e.target.value;const {w,h}=dim();
  for(const pg of P.pages){const im=await blobImg(pg.art);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);if(im){const s=Math.min(w/old.w,h/old.h);x.drawImage(im,0,0,old.w*s,old.h*s)}pg.art=await toBlob(c);if(!LAYOUTS[P.format][pg.layout])pg.layout=P.format==='strip'?'three':'hero';pg.thumb=null}
  sizeCanvas();await loadPage(0);for(let i=0;i<P.pages.length;i++)P.pages[i].thumb=await thumb(i);renderPages();save()};
// ---------- export ----------
$('#stExport').onclick=async()=>{await saveNow();const {w,h}=dim(),files=[];const base=(P.title||'comic').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'comic';
  for(let i=0;i<P.pages.length;i++){const pg=P.pages[i],c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);const im=await blobImg(pg.art);if(im)x.drawImage(im,0,0);const t=document.createElement('canvas');t.width=w;t.height=h;drawTop(t.getContext('2d'),pg,w,h);x.drawImage(t,0,0);
    files.push(new File([await toBlob(c)],base+'-'+String(i).padStart(2,'0')+(i?'':'-cover')+'.png',{type:'image/png'}))}
  try{if(navigator.canShare&&navigator.canShare({files})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files,title:P.title});return}}catch(e){if(e&&e.name==='AbortError')return}
  for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();await new Promise(r=>setTimeout(r,350))}
  msg('Exported '+files.length+' pages. Next: Post on Creator Corner.')};
// ---------- AI (Pollinations.ai: free, no key) ----------
const STYLE={manga:'black and white manga panel, clean ink lines, screentone shading, high contrast',webtoon:'full color webtoon illustration, soft cel shading, vibrant colors',chibi:'cute chibi anime style, pastel colors, big eyes, simple shapes',dark:'dark gritty seinen manga style, heavy black ink, dramatic shadows',shojo:'shojo manga style, sparkles, flowers, delicate lines, soft tones'};
// Inkdex only makes original characters, so famous names are refused before anything is sent.
const BLOCK=['naruto','sasuke','goku','vegeta','luffy','zoro','pikachu','pokemon','pokémon','mickey','spider-man','spiderman','batman','superman','gojo','sukuna','tanjiro','nezuko','denji','makima','ichigo','eren','mikasa','levi ackerman','sung jinwoo','anya forger','frieren','deku','all might','sailor moon','mario','sonic','elsa','hatsune','miku','totoro','doraemon','one piece','dragon ball','demon slayer','jujutsu','chainsaw man','attack on titan','my hero academia','genshin','minecraft','fortnite','harry potter','marvel','disney'];
const blocked=t=>{const l=' '+t.toLowerCase()+' ';return BLOCK.find(b=>new RegExp('[^a-z]'+b.replace(/[-]/g,'[- ]?')+'[^a-z]').test(l))};
const aiImgURL=(prompt,w,h,seed)=>'https://image.pollinations.ai/prompt/'+encodeURIComponent(prompt.slice(0,900))+'?width='+w+'&height='+h+'&seed='+seed+'&nologo=true&safe=true&model=flux';
function aiImage(prompt,w,h,seed){const sc=Math.min(1,1024/Math.max(w,h));const W=Math.max(256,Math.round(w*sc/64)*64),H=Math.max(256,Math.round(h*sc/64)*64);
  const one=sd=>new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';const t=setTimeout(()=>{i.src='';rej(new Error('timed out'))},120000);i.onload=()=>{clearTimeout(t);res(i)};i.onerror=()=>{clearTimeout(t);rej(new Error('the AI service is busy'))};i.src=aiImgURL(prompt,W,H,sd)});
  return one(seed).catch(()=>new Promise(r=>setTimeout(r,4000)).then(()=>one(seed+7)))}
const coverDraw=(x,img,[rx,ry,rw,rh])=>{const s=Math.max(rw/img.width,rh/img.height),dw=img.width*s,dh=img.height*s;x.save();x.beginPath();x.rect(rx,ry,rw,rh);x.clip();x.drawImage(img,rx+(rw-dw)/2,ry+(rh-dh)/2,dw,dh);x.restore()};
async function aiText(system,user){const r=await fetch('https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'openai',messages:[{role:'system',content:system},{role:'user',content:user}],seed:Math.floor(Math.random()*1e6)})});if(!r.ok)throw new Error('AI '+r.status);const j=await r.json();return j.choices&&j.choices[0]&&j.choices[0].message.content||''}
const parseChars=t=>t.split('\\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^([^:\\-–]{1,30})[:\\-–]\\s*(.+)$/);return m?{name:m[1].trim(),look:m[2].trim()}:{name:l.split(/\\s+/)[0],look:l}}).slice(0,6);
// Without the AI writer, split the story into panels ourselves so the user always gets pages.
function localPlan(story,chars,n){const sents=(story.match(/[^.!?\\n]+[.!?]*/g)||[story]).map(x=>x.trim()).filter(Boolean);const per=Math.max(1,Math.min(4,Math.ceil(sents.length/n)));const pages=[];for(let i=0;i<n;i++){const ss=sents.slice(i*per,i*per+per);if(!ss.length)break;pages.push({panels:ss.map(t=>({scene:t,caption:t.length>90?t.slice(0,87)+'…':t,dialogue:[]}))})}
  return {title:chars.length?chars[0].name+(/s$/i.test(chars[0].name)?"'":"'s")+' Story':'My Manga',characters:chars,pages:pages.length?pages:[{panels:[{scene:story,caption:'',dialogue:[]}]}]}}
async function aiPlan(story,chars,n,style){const sys='You turn a short story into a manga script. Reply with ONLY a JSON object, no other text: {"title":"short catchy title","characters":[{"name":"","look":"visual description: age, hair, eyes, clothes, one distinctive detail"}],"pages":[{"panels":[{"scene":"what the reader sees in this panel, naming the characters in it and the place","caption":"optional narration, max 12 words, or empty","dialogue":[{"who":"character name","text":"max 12 words","kind":"speech|thought|shout"}],"sfx":"optional sound effect word or empty"}]}]}. Use exactly '+n+' pages with 2 to 5 panels each, at most 2 dialogue lines per panel. Keep it all-ages friendly. All characters must be original: never use characters, names or settings from existing anime, manga, games, movies or books. Keep the given characters and their looks.';
  const txt=await aiText(sys,'Story: '+story+(chars.length?'\\nCharacters:\\n'+chars.map(c=>c.name+': '+c.look).join('\\n'):'')+'\\nStyle: '+style);
  const m=txt.match(/\\{[\\s\\S]*\\}/);if(!m)throw new Error('no script');const j=JSON.parse(m[0]);if(!j.pages||!j.pages.length)throw new Error('empty script');
  j.pages=j.pages.slice(0,n).map(pg=>({panels:(pg.panels||[]).slice(0,5).map(pn=>({scene:String(pn.scene||''),caption:String(pn.caption||''),sfx:String(pn.sfx||'').slice(0,14),dialogue:(pn.dialogue||[]).slice(0,2).map(d=>({who:String(d.who||''),text:String(d.text||'').slice(0,90),kind:['speech','thought','shout'].includes(d.kind)?d.kind:'speech'}))})).filter(pn=>pn.scene)})).filter(pg=>pg.panels.length);
  j.characters=(chars.length?chars:(j.characters||[]).slice(0,6).map(c=>({name:String(c.name||''),look:String(c.look||'')})));return j}
const LAY_FOR={manga:{1:'full',2:'two',3:'hero',4:'grid',5:'action'},strip:{1:'full',2:'two',3:'three',4:'four',5:'four'}};
const scenePrompt=(scene,chars,style)=>{let inS=chars.filter(c=>c.name&&scene.toLowerCase().includes(c.name.toLowerCase()));if(!inS.length)inS=chars.slice(0,2);const who=inS.map(c=>c.name+' ('+c.look+')').join(', ');return STYLE[style]+', '+scene+(who?', characters: '+who:'')+', original character design, no text, no speech bubbles, no watermark, no logo'};
let aiStop=false;
async function makeManga(){const story=$('#aiStory').value.trim(),chars=parseChars($('#aiChars').value),n=+$('#aiPages').value,style=$('#aiStyle').value;
  if(story.length<20)return aiStep('Write at least a sentence or two for your story.',0);
  const bad=blocked(story+' '+$('#aiChars').value);if(bad)return aiStep('"'+bad+'" belongs to an existing series. Inkdex only makes original characters, so rename it to your own.',0);
  aiStop=false;$('#aiGo').disabled=true;$('#aiProg').hidden=false;
  aiStep('Writing the script and designing your characters…',3);
  let plan;try{plan=await aiPlan(story,chars,n,style)}catch(e){plan=localPlan(story,chars,n);aiStep('The AI writer is busy, so your story was split into panels directly. Drawing now…',6)}
  if(aiStop)return;
  const fmt=P.format,{w,h}=FMT[fmt],seed=Math.floor(Math.random()*1e5),pages=[];
  const total=plan.pages.reduce((a,p)=>a+p.panels.length,0)+1;let done=0;
  const tick=t=>{done++;aiStep(t,8+done/total*90)};
  // Cover page
  const cover={...newPage('cover'),objs:[{k:'sfx',x:.08,y:.06,w:.84,h:.15,t:(plan.title||'MY MANGA').toUpperCase().slice(0,28),tx:.5,ty:.3}]};pages.push(cover);
  const build=async(pg,shots)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);const R=rects({...pg,layout:pg.layout});
    for(let k=0;k<R.length;k++){if(aiStop)return;try{const img=await aiImage(shots[k],R[k][2],R[k][3],seed+pages.length*10+k);coverDraw(x,img,R[k])}catch(e){x.fillStyle='#f3f3f3';x.fillRect(...R[k]);x.fillStyle='#999';x.font="700 24px system-ui";x.textAlign='center';x.fillText('Tap ✨ AI art to try this panel again',R[k][0]+R[k][2]/2,R[k][1]+R[k][3]/2)}tick('Drawing panel '+(done+1)+' of '+total+'…')}
    pg.art=await toBlob(c)};
  aiStep('Drawing the cover…',8);
  const lead=plan.characters[0];await build(cover,[STYLE[style]+', manga cover art, '+(lead?lead.name+' ('+lead.look+'), ':'')+story.slice(0,200)+', dramatic composition, original character design, no text, no watermark']);
  for(const sp of plan.pages){if(aiStop)return;const L=LAY_FOR[fmt][Math.min(5,sp.panels.length)];const pg=newPage(L);const R=rects(pg);const panels=sp.panels.slice(0,R.length);
    panels.forEach((pn,k)=>{const [rx,ry,rw,rh]=R[k];let oy=ry/h+.012;const bw=Math.min(.42,rw/w*.9),bh=fmt==='strip'?.045:.085;
      if(pn.caption){pg.objs.push({k:'caption',x:rx/w+.012,y:oy,w:Math.min(rw/w-.024,.6),h:fmt==='strip'?.03:.055,t:pn.caption,tx:0,ty:0});oy+=fmt==='strip'?.035:.065}
      pn.dialogue.forEach((d,j)=>{const bx=j%2?rx/w+rw/w-bw-.012:rx/w+.012;pg.objs.push({k:d.kind,x:bx,y:oy,w:bw,h:bh,t:d.text,tx:bx+bw/2+(j%2?-.05:.05),ty:Math.min(oy+bh+.05,(ry+rh)/h-.01)});oy+=bh*.8});
      if(pn.sfx)pg.objs.push({k:'sfx',x:rx/w+rw/w*.45,y:(ry+rh)/h-(fmt==='strip'?.05:.1),w:rw/w*.5,h:fmt==='strip'?.04:.08,t:pn.sfx.toUpperCase(),tx:0,ty:0})});
    await build(pg,panels.map(pn=>scenePrompt(pn.scene,plan.characters,style)));pages.push(pg)}
  if(aiStop)return;
  P={title:plan.title||'My manga',format:fmt,ai:true,pages};$('#stTitle').value=P.title;dirty=false;cur=0;sizeCanvas();await loadPage(0);for(let i=0;i<P.pages.length;i++)P.pages[i].thumb=await thumb(i);renderPages();await idb('readwrite',s=>s.put(P,'project'));
  aiStep('Done! Tap any page to edit it: move bubbles, change words, draw on top.',100);$('#aiGo').disabled=false;setTimeout(()=>{$('#stAI').close();$('#aiProg').hidden=true;msg('Your AI manga is ready. Make it yours, then export.')},1800)}
function aiStep(t,pct){$('#aiStep').textContent=t;$('#aiProg').hidden=false;$('#aiBar').style.width=pct+'%';if(!pct)$('#aiGo').disabled=false}
$('#stAIBtn').onclick=()=>{$('#aiProg').hidden=true;$('#aiGo').disabled=false;$('#aiStyle').value=P.format==='strip'?'webtoon':'manga';$('#stAI').showModal()};
$('#stAIForm').addEventListener('submit',e=>{e.preventDefault();makeManga()});
$('#aiCancel').onclick=()=>{aiStop=true;$('#aiGo').disabled=false;$('#stAI').close()};
// AI art for one panel.
let aiTarget=null;
function aiArtAt(p){const R=rects(P.pages[cur]);const {w,h}=dim();aiTarget=R.find(([x,y,rw,rh])=>p[0]>=x&&p[0]<=x+rw&&p[1]>=y&&p[1]<=y+rh)||[0,0,w,h];$('#aiArtProg').hidden=true;$('#aiArtGo').disabled=false;$('#aiArtStyle').value=P.format==='strip'?'webtoon':'manga';$('#stAIArt').showModal();$('#aiPrompt').focus()}
$('#stAIArt').querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const d=$('#aiPrompt').value.trim();if(d.length<4)return;const bad=blocked(d);if(bad){msg('"'+bad+'" belongs to an existing series. Describe your own original character instead.');return}
  $('#aiArtProg').hidden=false;$('#aiArtGo').disabled=true;try{const img=await aiImage(STYLE[$('#aiArtStyle').value]+', '+d+', original character design, no text, no speech bubbles, no watermark',aiTarget[2],aiTarget[3],Math.floor(Math.random()*1e5));pushUndo();coverDraw(ax,img,aiTarget);P.ai=true;save();$('#stAIArt').close();msg('Done! Draw on top or add bubbles.')}catch(err){msg('The AI art service is busy right now ('+err.message+'). Try again in a minute.');$('#aiArtProg').hidden=true;$('#aiArtGo').disabled=false}});
// Add a picture (for example a photo of a pencil sketch to ink over).
$('#stImg').onclick=()=>$('#stFile').click();
$('#stFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const img=await blobImg(f);if(!img)return msg('That file is not a picture this browser can open.');pushUndo();const {w,h}=dim();const s=Math.min(w/img.width,h/img.height);ax.globalAlpha=.9;ax.drawImage(img,(w-img.width*s)/2,(h-img.height*s)/2,img.width*s,img.height*s);ax.globalAlpha=1;save();msg('Picture added. Draw over it with the pen, then erase what you do not need.')};
// New comic and the start screen.
$('#stNew').onclick=()=>{$('#stKeep').hidden=true;$('#stStart').showModal()};
$('#stStart').addEventListener('click',async e=>{const b=e.target.closest('[data-start]');if(!b)return;$('#stStart').close();const k=b.dataset.start;try{localStorage.setItem('inkdex.studio.seen','1')}catch(_){}
  if(k==='ai')$('#stAIBtn').click();else if(k==='draw'&&!b.closest('dialog').dataset.first){if(!confirm('Start a new blank comic? The open one will be replaced, so export it first if you want to keep it.'))return;P=fresh();$('#stTitle').value=P.title;$('#stFormat').value=P.format;dirty=false;cur=0;sizeCanvas();await loadPage(0);for(let i=0;i<P.pages.length;i++)P.pages[i].thumb=await thumb(i);renderPages();save()}});
// ---------- start ----------
(async()=>{try{P=await idb('readonly',s=>s.get('project'))}catch(e){}if(!P||!P.pages||!P.pages.length)P=fresh();$('#stTitle').value=P.title;$('#stFormat').value=P.format;sizeCanvas();if(document.fonts)await document.fonts.load("40px Bangers").catch(()=>{});await document.fonts.load("700 30px 'Comic Neue'").catch(()=>{});await loadPage(0);
  for(let i=0;i<P.pages.length;i++)if(!P.pages[i].thumb)P.pages[i].thumb=await thumb(i);renderPages();fit();setTool('pen');
  let seen=false;try{seen=!!localStorage.getItem('inkdex.studio.seen')}catch(_){}if(!seen){const d=$('#stStart');d.dataset.first='1';$('#stKeep').hidden=true;d.showModal();d.addEventListener('close',()=>{delete d.dataset.first},{once:true})}})();
})();
</script>`;
  const url = SITE + 'studio/';
  return page({
    title: 'Inkdex Studio: Make Your Own Manga or Webcomic Free Online | Inkdex', desc: 'Draw your own manga or vertical-scroll webcomic in your browser for free. Panel layouts, pens, screentone, speech bubbles and sound effects, then publish on Inkdex Creator Corner.',
    url, rel: '../', body: body + require('./challenge.js').clientJS('../'), og: null,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Inkdex Studio', url, applicationCategory: 'DesignApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }]
  });
};
