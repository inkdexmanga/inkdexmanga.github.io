// "Save my data" page: everything Inkdex keeps lives in the visitor's own browser
// (my list, reading progress, subscriptions, likes, tier lists, Studio comics).
// This page backs it up to a file, restores it, and moves it to another device
// with a link. No account and no server: nothing leaves the device unless the user shares it.
module.exports = ({ page, SITE, FIREBASE }) => {
  const rel = '../', url = SITE + 'my-data/';
  const body = `<style>
.md-sum{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;list-style:none;padding:0;margin:14px 0 22px}
.md-sum li{background:var(--bg2,#f3f0ea);border-radius:14px;padding:14px;text-align:center}.md-sum b{display:block;font-size:28px;font-family:"Dela Gothic One","Arial Black",sans-serif}.md-sum small{opacity:.75}
.md-card{border:3px solid var(--edge,#111);border-radius:18px;padding:18px;margin:0 0 16px;box-shadow:5px 5px 0 var(--edge,#111);background:var(--card,#fff)}
.md-card h2{margin:0 0 6px}.md-card p{margin:6px 0 12px}.md-btns{display:flex;gap:10px;flex-wrap:wrap}
.md-btn{display:inline-flex;align-items:center;gap:8px;font-weight:900;font-size:16px;border:3px solid var(--edge,#111);border-radius:999px;padding:11px 20px;background:#d93216;color:#fff;cursor:pointer;text-decoration:none}
.md-btn.alt{background:var(--bg,#fff);color:inherit}.md-btn:disabled{opacity:.45;cursor:default}
.md-link{width:100%;font:14px ui-monospace,monospace;padding:10px;border-radius:10px;border:2px solid var(--edge,#111);margin:10px 0 0;background:var(--bg,#fff);color:inherit}
#mdMsg{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#111;color:#fff;padding:12px 18px;border-radius:999px;font-weight:700;z-index:80;max-width:92vw;text-align:center}#mdMsg[hidden]{display:none}
.md-in{border-color:#2bb24c;background:rgba(43,178,76,.1)}.md-in[hidden]{display:none}
</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / Save my data</p>
<h1 class="d">💾 Save my <span>data</span></h1>
<p class="lede">Inkdex works without an account, so your list, reading progress and comics are saved in <b>this browser</b>. Back them up so you never lose them, or move them to your phone or computer in one tap.</p>

<div class="md-card md-in" id="mdIncoming" hidden><h2 class="d">📲 Data from another device</h2><p id="mdInText">This link has Inkdex data in it.</p><div class="md-btns"><button class="md-btn" id="mdInMerge" type="button">Add it to this device</button><button class="md-btn alt" id="mdInNo" type="button">No thanks</button></div></div>

<h2 class="d">Saved on this device</h2>
<ul class="md-sum" id="mdSum"><li><b>…</b><small>Loading</small></li></ul>

<div class="md-card" id="mdCloud" hidden><h2 class="d">☁️ Sync with Google</h2><p id="mdCloudText">Sign in once on each device and your list, progress, subscriptions, likes and tier lists stay the same everywhere, automatically.</p>
<div class="md-btns"><button class="md-btn" id="mdIn" type="button">Sign in with Google</button><button class="md-btn" id="mdSync" type="button" hidden>🔄 Sync now</button><button class="md-btn alt" id="mdOut" type="button" hidden>Sign out</button></div></div>

<div class="md-card"><h2 class="d">⬇️ Back up to a file</h2><p>Download one small file with everything, including your Studio comic. Keep it in your Files app, Google Drive or email it to yourself.</p>
<div class="md-btns"><button class="md-btn" id="mdDown" type="button">💾 Download backup</button></div></div>

<div class="md-card"><h2 class="d">⬆️ Restore from a file</h2><p>Pick an Inkdex backup file. It's added to what's already here: your list and progress are combined, nothing gets deleted.</p>
<div class="md-btns"><label class="md-btn alt" for="mdFile">📂 Choose backup file</label><input type="file" id="mdFile" accept=".json,application/json" hidden></div></div>

<div class="md-card"><h2 class="d">📲 Move to another device</h2><p>Make a link with your list, progress, subscriptions and tier lists, then open it on your other phone or computer. (Studio comics are too big for a link, so use the backup file for those.)</p>
<div class="md-btns"><button class="md-btn" id="mdLink" type="button">🔗 Make transfer link</button><button class="md-btn alt" id="mdShare" type="button" hidden>📤 Send it</button></div>
<input class="md-link" id="mdLinkOut" readonly hidden aria-label="Transfer link"></div>

<p class="note">Your data stays private. It's never sent to Inkdex or anyone else. It only goes where you send the file or link yourself. Clearing your browser's history or site data erases what's saved here, so keep a backup.</p>
<div id="mdMsg" role="status" hidden></div>
<script>(()=>{
const $=s=>document.querySelector(s),VER=1;
const msg=t=>{const m=$('#mdMsg');m.textContent=t;m.hidden=false;clearTimeout(msg.t);msg.t=setTimeout(()=>m.hidden=true,3500)};
const keys=()=>Object.keys(localStorage).filter(k=>/^inkdex[.-]/.test(k));
const getJ=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return localStorage.getItem(k)}};
// Studio comics live in IndexedDB with image Blobs; turn them into text for the file and back.
const idb=(mode,fn)=>new Promise((res,rej)=>{const r=indexedDB.open('inkdex-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>rej(r.error);r.onsuccess=()=>{const t=r.result.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)}});
const toText=async v=>{if(v instanceof Blob)return{__blob:await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(v)})};if(Array.isArray(v))return Promise.all(v.map(toText));if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await toText(v[k]);return o}return v};
const fromText=async v=>{if(v&&v.__blob)return(await fetch(v.__blob)).blob();if(Array.isArray(v))return Promise.all(v.map(fromText));if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await fromText(v[k]);return o}return v};
const studio=async()=>{try{return await idb('readonly',s=>s.get('project'))}catch(e){return null}};

// Combine two saves without losing anything: lists are joined, numbers keep the higher one.
const merge=(a,b)=>{if(a==null)return b;if(b==null)return a;if(Array.isArray(a)&&Array.isArray(b)){const seen=new Set(a.map(x=>JSON.stringify(x)));return a.concat(b.filter(x=>!seen.has(JSON.stringify(x))))}
  if(typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const o={...a};for(const k in b)o[k]=merge(a[k],b[k]);return o}
  if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);return b};
const apply=async data=>{let n=0;for(const k in data.local||{}){if(!/^inkdex[.-]/.test(k))continue;const cur=getJ(k),v=merge(cur,data.local[k]);localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));n++}
  if(data.studio){const cur=await studio();const has=cur&&cur.pages&&cur.pages.some(p=>p.art||(p.objs&&p.objs.length));if(!has||confirm('Replace the comic open in Studio with "'+(data.studio.title||'the one in this backup')+'"?')){await idb('readwrite',s=>s.put(data.studio,'project'));n++}}
  return n};

const count=v=>!v?0:Array.isArray(v)?v.length:typeof v==='object'?Object.keys(v).length:1;
async function summary(){const L=k=>getJ(k);const cc=L('inkdex.cc')||{},st=await studio();
  const items=[[count(L('inkdex.saved')),'in My list'],[count(L('inkdex.progress')),'series with progress'],[count(cc.subs),'subscriptions'],[count(cc.liked),'likes'],[Object.values(cc.read||{}).reduce((a,r)=>a+(r.length||0),0),'episodes read'],[L('inkdex.tierlist')?1:0,'tier list'],[st&&st.pages?st.pages.length:0,'Studio pages']];
  $('#mdSum').innerHTML=items.map(([n,t])=>'<li><b>'+n+'</b><small>'+t+'</small></li>').join('')}

async function pack(withStudio){const local={};keys().forEach(k=>local[k]=getJ(k));const d={app:'inkdex',v:VER,saved:new Date().toISOString(),local};if(withStudio){const s=await studio();if(s)d.studio=await toText(s)}return d}
$('#mdDown').onclick=async()=>{const b=$('#mdDown');b.disabled=true;try{const d=await pack(true),blob=new Blob([JSON.stringify(d)],{type:'application/json'}),name='inkdex-backup-'+d.saved.slice(0,10)+'.json',f=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f],title:'Inkdex backup'});msg('Backup saved ✅');return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg('Backup downloaded ✅')}catch(e){msg('Could not make the backup: '+e.message)}finally{b.disabled=false}};
$('#mdFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=JSON.parse(await f.text());if(d.app!=='inkdex')throw Error('That is not an Inkdex backup file');if(d.studio)d.studio=await fromText(d.studio);await apply(d);await summary();msg('Restored ✅ Your data is back')}catch(err){msg('Could not restore: '+err.message)}};

// Transfer links carry compressed data after the # so it never reaches any server.
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const zip=async s=>{if(!window.CompressionStream)return'r'+b64(new TextEncoder().encode(s));const b=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();return'z'+b64(new Uint8Array(b))};
const unzip=async s=>{const t=s[0],u=unb64(s.slice(1));if(t==='r')return new TextDecoder().decode(u);return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
$('#mdLink').onclick=async()=>{const d=await pack(false),link=location.origin+location.pathname+'#d='+await zip(JSON.stringify(d)),o=$('#mdLinkOut');o.value=link;o.hidden=false;o.select();
  try{await navigator.clipboard.writeText(link);msg('Link copied ✅ Open it on your other device')}catch(e){msg('Copy the link below and open it on your other device')}
  if(navigator.share){$('#mdShare').hidden=false;$('#mdShare').onclick=()=>navigator.share({title:'My Inkdex data',url:link}).catch(()=>{})}};

const incoming=async()=>{const m=location.hash.match(/^#d=(.+)$/);if(!m)return;let d;try{d=JSON.parse(await unzip(m[1]));if(d.app!=='inkdex')throw 0}catch(e){msg('That transfer link is broken or incomplete.');return}
  history.replaceState(null,'',location.pathname);const box=$('#mdIncoming');box.hidden=false;const L=d.local||{},cc=L['inkdex.cc']||{};
  $('#mdInText').textContent='This link has '+[[count(L['inkdex.saved']),'in My list'],[count(L['inkdex.progress']),'with progress'],[count(cc.subs),'subscriptions']].filter(x=>x[0]).map(x=>x[0]+' '+x[1]).join(', ')+(Object.keys(L).length?'':' nothing yet')+'. Add it to this device? Nothing here gets deleted.';
  $('#mdInMerge').onclick=async()=>{await apply(d);box.hidden=true;await summary();msg('Done ✅ Your data is on this device now')};$('#mdInNo').onclick=()=>box.hidden=true};incoming();addEventListener('hashchange',incoming);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
summary();
// Google sync (Firebase). Same account document as the home page: users/{uid}.
const FB=${JSON.stringify(FIREBASE || null)};
if(FB&&FB.apiKey){$('#mdCloud').hidden=false;(async()=>{const B='https://www.gstatic.com/firebasejs/10.12.2/';let A,F,auth,db,user=null;
  try{const [App,a,f]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);A=a;F=f;const app=App.initializeApp(FB);auth=A.getAuth(app);db=F.getFirestore(app)}catch(e){$('#mdCloudText').textContent='Google sync could not load right now. Try again later.';$('#mdIn').hidden=true;return}
  const sync=async()=>{if(!user)return;const ref=F.doc(db,'users',user.uid),snap=await F.getDoc(ref),d=snap.exists()?snap.data():{};const local={};
    for(const k in d.local||{})try{local[k]=JSON.parse(d.local[k])}catch(e){local[k]=d.local[k]}
    if(d.saved)local['inkdex.saved']=d.saved;if(d.prefs)local['inkdex.prefs']=d.prefs;if(d.theme)local['inkdex.theme']=d.theme;
    await apply({local});const out={},skip=['inkdex.saved','inkdex.prefs','inkdex.theme','inkdex.studio.seen'];keys().filter(k=>!skip.includes(k)).forEach(k=>out[k]=localStorage.getItem(k));
    await F.setDoc(ref,{local:out,saved:getJ('inkdex.saved')||[],updated:Date.now()},{merge:true});await summary()};
  const paint=()=>{$('#mdIn').hidden=!!user;$('#mdSync').hidden=$('#mdOut').hidden=!user;$('#mdCloudText').textContent=user?'Signed in as '+(user.displayName||user.email||'you')+'. Your data syncs to your Google account. Sign in on your other devices to get it there too.':'Sign in once on each device and your list, progress, subscriptions, likes and tier lists stay the same everywhere, automatically.'};
  A.onAuthStateChanged(auth,async u=>{user=u;paint();if(u)try{await sync();msg('Synced ✅')}catch(e){msg('Sync failed: '+e.message)}});
  $('#mdIn').onclick=async()=>{try{await A.signInWithPopup(auth,new A.GoogleAuthProvider())}catch(e){if(e.code!=='auth/popup-closed-by-user')msg('Sign-in was blocked. Allow pop-ups and try again.')}};
  $('#mdSync').onclick=async()=>{try{await sync();msg('Synced ✅')}catch(e){msg('Sync failed: '+e.message)}};
  $('#mdOut').onclick=async()=>{await A.signOut(auth);msg('Signed out. Your data stays on this device.')};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&user)sync().catch(()=>{})})})()}
})()</script>`;
  return page({ title: 'Save My Data: Back Up and Move Your Manga List | Inkdex', desc: 'Back up your Inkdex manga list, reading progress, subscriptions, tier lists and Studio comics, or move them to another device with one link. No account needed.', url, rel, body, jsonld: [] });
};
