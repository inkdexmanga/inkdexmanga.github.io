#!/usr/bin/env node
// Draws the link-preview images (og/<slug>.jpg, 1200x630) shown when Inkdex pages are shared
// on Discord, Reddit, X, iMessage and so on. Needs Playwright: `node tools/og-images.js` (only
// missing images are drawn; pass --all to redraw everything). Run it after adding new series.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const cut = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); return html.slice(a, b + to.length); };
const code = [
  "const enc=s=>encodeURIComponent(s);",
  "const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));",
  cut('/* ===== Built-in sample catalog', "].map((m,i)=>({...m,...(COVER_TINT[m.title]||{}),id:'o'+(i+1),cover:null}));"),
  cut('/* ===== Original cover illustrations', 'OFF.forEach((m,i)=>m.motif=MOTIF_LIST[i]);'),
  'return {OFF,art,esc,ACC,motifOf};'
].join('\n');
const { OFF, art, esc, ACC, motifOf } = new Function(code)();
const skyOf = m => m.sky || motifOf(m).sky;
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/['’!]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const readers = fs.existsSync(path.join(root, 'data/readers.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'data/readers.json'), 'utf8')) : {};
const out = path.join(root, 'og');
fs.mkdirSync(out, { recursive: true });
const all = process.argv.includes('--all');

const FONT = `<link href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap" rel="stylesheet">`;
const base = `*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:"Zen Kaku Gothic New",system-ui,sans-serif}.d{font-family:"Dela Gothic One","Arial Black",sans-serif;font-weight:400}
.logo{display:flex;align-items:center;gap:14px;font-size:38px;color:#fff}.logo i{width:56px;height:56px;border-radius:12px;background:#e8381b;border:4px solid #111;display:grid;place-items:center;font-style:normal;font-size:28px;transform:rotate(-6deg);color:#fff}
.cv{border:6px solid #111;box-shadow:16px 16px 0 #111;overflow:hidden;background:#111}.cv svg{display:block;width:100%;height:100%}`;
const seriesHTML = m => {
  const [a, b] = skyOf(m), acc = m.acc || ACC[m.motif] || '#e8381b', r = readers[m.title];
  const size = m.title.length > 26 ? 58 : m.title.length > 16 ? 72 : 92;
  return `<!DOCTYPE html><html><head>${FONT}<style>${base}
body{background:linear-gradient(135deg,${a},${b});position:relative}
.ht{position:absolute;inset:0;background-image:radial-gradient(rgba(0,0,0,.28) 1.6px,transparent 1.8px);background-size:14px 14px}
.slab{position:absolute;left:-60px;top:0;bottom:0;width:780px;background:#0c0c0e;transform:skewX(-10deg);border-right:10px solid ${acc}}
.txt{position:absolute;left:64px;top:56px;width:640px;color:#fff;display:flex;flex-direction:column;height:520px}
h1{font-size:${size}px;line-height:1.02;margin:auto 0 18px;text-wrap:balance}
.k{font-size:26px;font-weight:900;color:${acc === '#111' ? '#e8381b' : acc};letter-spacing:.04em;text-transform:uppercase}
.meta{font-size:26px;font-weight:700;color:#cfcdc8}.meta b{color:#fff}
.cv{position:absolute;right:70px;top:46px;width:356px;height:534px;transform:rotate(4deg)}</style></head><body>
<div class="ht"></div><div class="slab"></div>
<div class="txt"><div class="logo d"><i>ID</i>Inkdex</div><h1 class="d">${esc(m.title)}</h1><div class="k">Where to read it legally</div><div class="meta" style="margin-top:10px">${esc(m.author)} · ${m.year}${r ? ` · <b>${r.readers.toLocaleString('en-US')}</b> readers` : ''}</div></div>
<div class="cv">${art(m)}</div></body></html>`;
};
const homeHTML = () => {
  const picks = ['One Piece', 'Chainsaw Man', 'Frieren: Beyond Journey\'s End'].map(t => OFF.find(m => m.title === t)).filter(Boolean);
  return `<!DOCTYPE html><html><head>${FONT}<style>${base}
body{background:#0c0c0e;position:relative;color:#fff}
.burst{position:absolute;inset:-200px;background:repeating-conic-gradient(from 0deg at 72% 50%,#e8381b 0 6deg,#c62a12 6deg 12deg)}
.slab{position:absolute;left:-60px;top:0;bottom:0;width:700px;background:#0c0c0e;transform:skewX(-10deg);border-right:10px solid #fff}
.txt{position:absolute;left:64px;top:60px;width:580px}h1{font-size:76px;line-height:1.02;margin:120px 0 20px}p{font-size:30px;font-weight:700;color:#cfcdc8}
.cv{position:absolute;width:250px;height:375px;top:128px}</style></head><body><div class="burst"></div><div class="slab"></div>
<div class="txt"><div class="logo d"><i>ID</i>Inkdex</div><h1 class="d">Find your next manga</h1><p>And every legal place to read it.</p></div>
${picks.map((m, i) => `<div class="cv" style="left:${700 + i * 150}px;transform:rotate(${(i - 1) * 7}deg) translateY(${i === 1 ? -20 : 10}px);z-index:${i === 1 ? 3 : 1}">${art(m)}</div>`).join('')}</body></html>`;
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const jobs = [['home', homeHTML()], ...OFF.map(m => [slug(m.title), seriesHTML(m)])];
  let made = 0;
  for (const [name, doc] of jobs) {
    const file = path.join(out, name + '.jpg');
    if (!all && fs.existsSync(file)) continue;
    await p.setContent(doc, { waitUntil: 'networkidle' }).catch(() => {});
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: file, type: 'jpeg', quality: 84 });
    made++;
  }
  await b.close();
  console.log(`Drew ${made} preview images (${jobs.length} total).`);
})();
