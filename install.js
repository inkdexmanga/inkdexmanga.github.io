// Inkdex "Install the app" button. Uses the browser's install prompt where there is one
// (Chrome, Edge, Android) and shows Add to Home Screen steps on iPhone and iPad.
(()=>{
  const K='inkdex.install',d=document;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone)return;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let evt=null,pill=null;
  const css=d.createElement('style');
  css.textContent='.ixp{position:fixed;left:14px;bottom:14px;z-index:2147483000;display:flex;align-items:center;gap:6px;font:800 15px system-ui,sans-serif;background:#111;color:#fff;border:3px solid #fff;border-radius:999px;padding:9px 8px 9px 14px;box-shadow:0 6px 20px rgba(0,0,0,.35);animation:ixin .5s cubic-bezier(.3,1.5,.5,1)}.ixp button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}.ixp .x{width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.18);font-size:14px}@keyframes ixin{from{transform:translateY(120%)}}'+
  '.ixs{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}.ixs>div{background:#fff;color:#111;max-width:440px;width:100%;border-radius:20px 20px 0 0;padding:22px 22px 30px;font:16px/1.45 system-ui,sans-serif}.ixs h2{margin:0 0 10px;font:900 22px system-ui,sans-serif}.ixs ol{padding-left:22px;margin:0 0 14px}.ixs li{margin:8px 0}.ixs button{font:800 16px system-ui,sans-serif;width:100%;padding:12px;border-radius:12px;border:3px solid #111;background:#d93216;color:#fff;cursor:pointer}'+
  '@media(prefers-reduced-motion:reduce){.ixp{animation:none}}';
  d.head.appendChild(css);
  function sheet(){
    const s=d.createElement('div');s.className='ixs';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label','Install Inkdex');
    s.innerHTML='<div><h2>📲 Get the Inkdex app</h2>'+(ios
      ?'<ol><li>Tap the <b>Share</b> button <span aria-hidden="true">⬆️</span> at the bottom (or top) of Safari.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Inkdex now opens like an app.</li></ol>'
      :'<ol><li>Open your browser menu (⋮ or ⋯).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Inkdex now opens like an app, even offline for pages you visited.</li></ol>')+
      '<p style="opacity:.75;margin:0 0 14px">Free, no account, no app store. Your list and streaks stay on your device.</p><button type="button">Got it</button></div>';
    const close=()=>s.remove();s.addEventListener('click',e=>{if(e.target===s||e.target.tagName==='BUTTON')close()});
    d.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();d.removeEventListener('keydown',k)}});
    d.body.appendChild(s);s.querySelector('button').focus();
  }
  async function install(){
    if(evt){evt.prompt();const r=await evt.userChoice.catch(()=>({}));evt=null;if(r.outcome==='accepted'){hide();try{localStorage.setItem(K,'done')}catch(e){}}return}
    sheet();
  }
  function hide(){if(pill){pill.remove();pill=null}}
  function show(){
    let st='';try{st=localStorage.getItem(K)||''}catch(e){}
    if(pill||st==='done'||(st&&Date.now()-(+st)<14*864e5))return; // dismissed: wait two weeks
    pill=d.createElement('div');pill.className='ixp';
    pill.innerHTML='<button type="button" class="go">📲 Install Inkdex</button><button type="button" class="x" aria-label="Not now">✕</button>';
    pill.querySelector('.go').onclick=install;
    pill.querySelector('.x').onclick=()=>{hide();try{localStorage.setItem(K,String(Date.now()))}catch(e){}};
    d.body.appendChild(pill);
  }
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();evt=e;setTimeout(show,4000)});
  addEventListener('appinstalled',()=>{hide();try{localStorage.setItem(K,'done')}catch(e){}});
  d.addEventListener('click',e=>{const t=e.target.closest('[data-install]');if(t){e.preventDefault();install()}});
  // iPhone/iPad Safari has no install prompt: offer the steps on a later visit.
  if(ios){let n=0;try{n=+(localStorage.getItem('inkdex.visits')||0)+1;localStorage.setItem('inkdex.visits',n)}catch(e){}if(n>=2)setTimeout(show,6000)}
})();
