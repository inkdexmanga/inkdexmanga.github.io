#!/usr/bin/env node
// Draws ready-to-post social images into share/ and writes share/index.html (not linked, noindex)
// with a caption to copy for each one:
//   - "Where to start the manga" slides (1080x1920) for TikTok photo posts, Reels and Stories
//   - "If you liked X, read these" slides (1080x1920)
//   - Pinterest pins (1000x1500) for the gift guide and the tier list maker
// Needs Playwright: `node tools/share-kit.js`. Re-run after the anime guide changes.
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
const accOf = m => { const a = m.acc || ACC[m.motif] || '#e8381b'; return a === '#111' ? '#e8381b' : a; };
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/['’!]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const byTitle = t => OFF.find(m => m.title === t);
const GUIDE = JSON.parse(fs.readFileSync(path.join(root, 'data/anime-guide.json'), 'utf8'));
const READERS = fs.existsSync(path.join(root, 'data/readers.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'data/readers.json'), 'utf8')) : {};
const readersOf = m => (READERS[m.title] || {}).readers || 0;
const out = path.join(root, 'share');
fs.mkdirSync(out, { recursive: true });
const tag = t => '#' + t.replace(/[^A-Za-z0-9]/g, '');

const FONT = `<link href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap" rel="stylesheet">`;
const base = (w, h) => `*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;overflow:hidden;font-family:"Zen Kaku Gothic New",system-ui,sans-serif;color:#fff;position:relative;background:#0c0c0e}
.d{font-family:"Dela Gothic One","Arial Black",sans-serif;font-weight:400}
.logo{display:flex;align-items:center;gap:16px;font-size:44px}.logo i{width:66px;height:66px;border-radius:14px;background:#e8381b;border:5px solid #111;display:grid;place-items:center;font-style:normal;font-size:32px;transform:rotate(-6deg)}
.cv{border:8px solid #111;box-shadow:20px 20px 0 #111;overflow:hidden;background:#111;position:absolute}.cv svg{display:block;width:100%;height:100%}
.ht{position:absolute;inset:0;background-image:radial-gradient(rgba(0,0,0,.3) 2px,transparent 2.2px);background-size:18px 18px}
.foot{position:absolute;left:0;right:0;bottom:0;background:#e8381b;padding:34px 60px;font-size:40px;font-weight:900;border-top:8px solid #111}`;

// 1) Where to start the manga after the anime
const guideSlide = g => {
  const m = byTitle(g.title), [a, b] = skyOf(m), acc = accOf(m);
  return `<!DOCTYPE html><html><head>${FONT}<style>${base(1080, 1920)}
body{background:linear-gradient(160deg,${a},${b})}
.top{position:absolute;left:60px;right:60px;top:80px}
.hook{font-size:76px;line-height:1.08;margin-top:60px;text-shadow:6px 6px 0 #111}
.cv{left:300px;top:560px;width:480px;height:720px;transform:rotate(-4deg)}
.box{position:absolute;left:50px;right:50px;top:1330px;background:#0c0c0e;border:8px solid ${acc};border-radius:28px;padding:40px 46px;transform:rotate(1deg)}
.k{font-size:38px;font-weight:900;color:#cfcdc8;text-transform:uppercase;letter-spacing:.04em}
.big{font-size:118px;line-height:1;margin:14px 0 6px;color:#fff}.big span{color:${acc}}
.sub{font-size:36px;font-weight:700;color:#cfcdc8}</style></head><body><div class="ht"></div>
<div class="top"><div class="logo d"><i>ID</i>Inkdex</div><h1 class="d hook">Finished the ${esc(m.title)} anime?</h1></div>
<div class="cv">${art(m)}</div>
<div class="box"><div class="k">Start the manga at</div><div class="big d">Chapter <span>${g.start}</span></div><div class="sub">${g.volume ? `That's volume ${g.volume}. ` : ''}${g.lastChapter ? `That's ${g.lastChapter - g.start + 1} chapters the anime hasn't covered, and the manga is complete at ${g.lastChapter}.` : 'It picks up right where the anime stops.'}</div></div>
<div class="foot">Full guide: inkdexmanga.github.io</div></body></html>`;
};

// 2) If you liked X, read these
const likeOf = m => OFF.filter(x => x !== m).map(x => { const s = x.genres.filter(g => m.genres.includes(g)); return { x, s, score: s.length * 10 + (x.genres[0] === m.genres[0] ? 4 : 0) + Math.log10(readersOf(x) + 10) }; })
  .filter(o => o.s.length).sort((a, b) => b.score - a.score).slice(0, 3).map(o => o.x);
const likeSlide = (m, picks) => `<!DOCTYPE html><html><head>${FONT}<style>${base(1080, 1920)}
.burst{position:absolute;inset:-400px;background:repeating-conic-gradient(from 0deg at 50% 46%,${accOf(m)} 0 5deg,#0c0c0e 5deg 10deg);opacity:.55}
.top{position:absolute;left:60px;right:60px;top:80px}
.hook{font-size:84px;line-height:1.06;margin-top:70px;text-shadow:6px 6px 0 #111}.hook span{color:#ffd400}
.cv{width:300px;height:450px}
.lbl{position:absolute;width:330px;text-align:center;font-size:34px;font-weight:900;line-height:1.15;text-shadow:3px 3px 0 #111}</style></head><body><div class="burst"></div>
<div class="top"><div class="logo d"><i>ID</i>Inkdex</div><h1 class="d hook">Loved <span>${esc(m.title)}</span>? Read these next</h1></div>
${picks.map((x, i) => { const left = [50, 390, 730][i], top = [820, 760, 820][i]; return `<div class="cv" style="left:${left}px;top:${top}px;transform:rotate(${(i - 1) * 5}deg)">${art(x)}</div><div class="lbl" style="left:${left - 15}px;top:${top + 490}px">${i + 1}. ${esc(x.title)}</div>`; }).join('')}
<div class="foot">More picks + where to read: inkdexmanga.github.io</div></body></html>`;

// 3) Pinterest pins
const pin = (title, sub, covers, bg) => `<!DOCTYPE html><html><head>${FONT}<style>${base(1000, 1500)}
body{background:${bg}}.top{position:absolute;left:56px;right:56px;top:60px}
h1{font-size:96px;line-height:1.02;margin-top:60px;text-shadow:6px 6px 0 #111}p{font-size:40px;font-weight:900;margin-top:24px;color:#fff}
.cv{width:300px;height:450px}</style></head><body><div class="ht"></div>
<div class="top"><div class="logo d"><i>ID</i>Inkdex</div><h1 class="d">${title}</h1><p>${sub}</p></div>
${covers.map((x, i) => `<div class="cv" style="left:${[60, 350, 640][i]}px;top:${[840, 790, 840][i]}px;transform:rotate(${(i - 1) * 6}deg);z-index:${i === 1 ? 2 : 1}">${art(x)}</div>`).join('')}
<div class="foot">inkdexmanga.github.io</div></body></html>`;

const jobs = [];
const SITE = 'https://inkdexmanga.github.io/';
GUIDE.guides.filter(g => !g.full && byTitle(g.title)).forEach(g => {
  const m = byTitle(g.title), s = slug(m.title);
  jobs.push({ file: `start-${s}.jpg`, w: 1080, h: 1920, doc: guideSlide(g), group: 'Where to start the manga (TikTok, Reels, Stories)',
    caption: `Finished the ${m.title} anime? Start the manga at chapter ${g.start}${g.volume ? ` (volume ${g.volume})` : ''}${g.lastChapter ? `. ${g.lastChapter - g.start + 1} chapters the anime hasn't touched, and the manga is finished at ${g.lastChapter}` : ''} 📖 Full guide and legal places to read: ${SITE}anime-to-manga/${s}/ ${tag(m.title)} ${tag(m.title + 'manga')} #manga #anime #animetomanga #mangarecommendations #booktok` });
});
OFF.filter(m => readersOf(m) >= 9000).sort((a, b) => readersOf(b) - readersOf(a)).slice(0, 10).forEach(m => {
  const picks = likeOf(m), s = slug(m.title);
  jobs.push({ file: `like-${s}.jpg`, w: 1080, h: 1920, doc: likeSlide(m, picks), group: '“If you liked…” recommendations (TikTok, Reels, Stories)',
    caption: `If you loved ${m.title}, read these next: ${picks.map((x, i) => `${i + 1}. ${x.title}`).join(' ')} 🔥 More picks: ${SITE}manga-like/${s}/ ${tag(m.title)} #manga #mangarecommendations #anime #whattoread #booktok` });
});
const P = t => byTitle(t);
const pins = [
  ['pin-gifts.jpg', 'Best Manga Gifts of 2026', 'Box sets, starter volumes and more', ['Death Note', 'Demon Slayer', 'One Piece'], 'linear-gradient(160deg,#9e0f22,#d42a1f)', `The best manga gifts of 2026: box sets, starter volumes and picks for every kind of reader 🎁 ${SITE}gifts/ #mangagifts #giftideas #manga #anime #christmasgifts`],
  ['pin-tier-list.jpg', 'Make Your Manga Tier List', `Rank ${OFF.length} series from S to D. Free.`, ['Chainsaw Man', 'Jujutsu Kaisen', 'Frieren: Beyond Journey\'s End'], 'linear-gradient(160deg,#ff5a5f,#5fa8ff)', `Make your own manga tier list and share it 🏆 Drag covers from S to D, then save the image: ${SITE}tier-list/ #tierlist #manga #anime #mangatierlist`],
  ['pin-anime-to-manga.jpg', 'Where Does the Anime End?', 'The exact manga chapter to start next', ['Chainsaw Man', 'Solo Leveling', 'Gachiakuta'], 'linear-gradient(160deg,#1a1a2e,#e8381b)', `Where does the anime end? Find the exact manga chapter to start for Chainsaw Man, Solo Leveling, Gachiakuta and more 📖 ${SITE}anime-to-manga/ #anime #manga #animetomanga`],
  ['pin-beginners.jpg', 'Manga for Beginners', 'Short, finished and impossible to put down', ['Death Note', 'Fullmetal Alchemist', 'A Silent Voice'], 'linear-gradient(160deg,#0f3fbf,#2d6cff)', `New to manga? Start with these short, finished series you can read in a weekend 📚 ${SITE} #manga #mangaforbeginners #booktok #anime`],
].filter(p => p[3].every(P));
pins.forEach(([file, t, sub, cov, bg, caption]) => jobs.push({ file, w: 1000, h: 1500, doc: pin(esc(t), esc(sub), cov.map(P), bg), group: 'Pinterest pins', caption }));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const j of jobs) {
    await p.setViewportSize({ width: j.w, height: j.h });
    await p.setContent(j.doc, { waitUntil: 'networkidle' }).catch(() => {});
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, j.file), type: 'jpeg', quality: 82 });
  }
  await b.close();
  const groups = [...new Set(jobs.map(j => j.group))];
  fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Inkdex share kit</title>
<style>body{font-family:system-ui,sans-serif;background:#0c0c0e;color:#fff;margin:0;padding:20px;max-width:1100px;margin:auto}h1{margin:0 0 6px}p{color:#cfcdc8}h2{margin-top:34px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}.it{background:#1b1b20;border-radius:14px;padding:10px}.it img{width:100%;border-radius:8px;display:block}
textarea{width:100%;box-sizing:border-box;height:110px;margin-top:8px;background:#0c0c0e;color:#fff;border:1px solid #444;border-radius:8px;padding:8px;font:13px system-ui}
.bt{display:flex;gap:8px;margin-top:6px}.bt a,.bt button{flex:1;text-align:center;padding:9px;border-radius:999px;border:0;background:#e8381b;color:#fff;font-weight:700;text-decoration:none;font-size:14px;cursor:pointer}.bt a{background:#333}</style></head><body>
<h1>Inkdex share kit</h1><p>Ready-made images for TikTok (photo mode), Instagram Reels and Stories, and Pinterest. Tap <b>Save image</b>, then <b>Copy caption</b>, and post. One or two posts a day works best. Pinterest pins keep sending visitors for months.</p>
${groups.map(g => `<h2>${g}</h2><div class="g">${jobs.filter(j => j.group === g).map(j => `<div class="it"><img src="${j.file}" loading="lazy" alt=""><textarea readonly>${j.caption.replace(/</g, '&lt;')}</textarea><div class="bt"><a href="${j.file}" download>Save image</a><button type="button" onclick="navigator.clipboard.writeText(this.parentNode.previousElementSibling.value).then(()=>{this.textContent='Copied!'})">Copy caption</button></div></div>`).join('')}</div>`).join('')}
</body></html>
`);
  console.log(`Drew ${jobs.length} share images into share/.`);
})();
