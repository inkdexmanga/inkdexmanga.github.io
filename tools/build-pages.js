// Builds one search-friendly page per series, one page per genre, and sitemap.xml.
// Run from the repository root:  node tools/build-pages.js
// It reads the catalog, cover art and settings straight from index.html, so edit those there.
const fs = require('fs');
const path = require('path');

const SITE = 'https://inkdexmanga.github.io/';
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const cut = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); if (a < 0 || b < 0) throw new Error('Marker not found: ' + from); return html.slice(a, b + to.length); };
const code = [
  "const enc=s=>encodeURIComponent(s);",
  "const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));",
  cut('const CONFIG={', '};'),
  html.slice(html.indexOf('const PLAT={'), html.indexOf('const PUBNAME=')),
  cut('const PUBNAME=', '};'),
  cut('/* ===== Built-in sample catalog', "].map((m,i)=>({...m,...(COVER_TINT[m.title]||{}),id:'o'+(i+1),cover:null}));"),
  cut('/* ===== Original cover illustrations', 'OFF.forEach((m,i)=>m.motif=MOTIF_LIST[i]);'),
  'return {CONFIG,PLAT,PUBNAME,OFF,art,esc,enc,NO_ANIME,KU_URL};'
].join('\n');
const { CONFIG, PLAT, PUBNAME, OFF, art, esc, enc, NO_ANIME, KU_URL } = new Function(code)();

const READERS = fs.existsSync(path.join(root, 'data', 'readers.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'data', 'readers.json'), 'utf8')) : {};
const readersOf = m => (READERS[m.title] || {}).readers || 0;
const readJSON = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const GUIDE = readJSON('data/anime-guide.json');
// Official trailers (YouTube IDs from official channels only). Series without one get a YouTube search button.
const TRAILERS = readJSON('data/trailers.json');
const ytId = m => /^[\w-]{11}$/.test(TRAILERS[m.title] || '') ? TRAILERS[m.title] : '';
const ytSearch = m => 'https://www.youtube.com/results?search_query=' + enc(m.title + ' anime official trailer');
const trailerBlock = m => {
  if (NO_ANIME.has(m.title)) return '';
  const id = ytId(m);
  if (!id) return `<p><a class="trl" href="${ytSearch(m)}" target="_blank" rel="noopener">▶ Watch the official ${esc(m.title)} anime trailer</a></p>`;
  return `<div class="box yt"><h2 class="d" style="margin-top:0">▶ ${esc(m.title)} official trailer</h2><button type="button" class="ytf" data-yt="${id}" aria-label="Play the ${esc(m.title)} trailer"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span>▶</span></button></div><script>document.querySelectorAll('.ytf').forEach(b=>b.onclick=()=>{b.outerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0" title="Trailer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>'})</script>`;
};
const NEWS = readJSON('data/new.json');
const guideOf = m => GUIDE.guides.find(x => x.title === m.title);
const amazon = q => `https://www.amazon.com/s?k=${enc(q)}&tag=${enc(CONFIG.amazonTag)}`;
const LIKE_MIN = 9000;
let LIKE = [];
const hasOg = s => fs.existsSync(path.join(root, 'og', s + '.jpg'));
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/['’!]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
OFF.forEach(m => { m.slug = slug(m.title); });
const GENRES = [...new Set(OFF.flatMap(m => m.genres))].filter(g => OFF.filter(m => m.genres.includes(g)).length >= 3).sort();
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const article = w => /^[aeiou]/i.test(w) ? 'an' : 'a';

function platforms(m) {
  const out = (PLAT[m.pub] || []).map(([n, s, u]) => ({ n, s, u: typeof u === 'function' ? u(m.title) : u, cls: 'red', rel: 'noopener' }));
  if (!out.length) out.push({ n: 'Find official sources', s: 'Legal reading options', u: 'https://www.google.com/search?q=' + enc('where to read ' + m.title + ' manga legally official'), cls: 'red', rel: 'noopener' });
  out.push({n:'Libby',s:'100% free with a library card',u:`https://www.overdrive.com/search?q=${enc(m.title)}`,cls:'red',rel:'noopener'});
  out.push({n:'Hoopla',s:'100% free with a library card',u:`https://www.hoopladigital.com/search?q=${enc(m.title)}&scope=everything`,cls:'red',rel:'noopener'});
  out.push({ n: 'Amazon', s: 'Buy print & Kindle volumes', u: `https://www.amazon.com/s?k=${enc(m.title + ' manga')}&tag=${enc(CONFIG.amazonTag)}`, cls: '', rel: 'sponsored noopener' });
  if (!NO_ANIME.has(m.title)) { const cu = 'https://www.crunchyroll.com/search?q=' + enc(m.title); out.push({ n: 'Watch the anime', s: 'Search on Crunchyroll', u: CONFIG.crunchyrollRef ? CONFIG.crunchyrollRef + enc(cu) : cu, cls: '', rel: 'sponsored noopener' }); }
  out.push({ n: 'Kindle Unlimited', s: 'Free trial: read manga digitally', u: KU_URL + enc(CONFIG.amazonTag), cls: '', rel: 'sponsored noopener' });
  out.push({ n: 'BOOK☆WALKER', s: 'Digital volumes', u: `https://global.bookwalker.jp/search/?word=${enc(m.title)}${CONFIG.bookwalkerRef ? '&' + CONFIG.bookwalkerRef : ''}`, cls: '', rel: 'sponsored noopener' });
  return out;
}

const CSS = `.tipbtn{display:inline-flex;align-items:center;gap:6px;background:#00d64f;color:#05140a!important;font-weight:900;padding:8px 14px;border-radius:999px;text-decoration:none;border:2px solid #111;box-shadow:3px 3px 0 #111;margin-left:4px}:root{color-scheme:light dark;--bg:light-dark(#fff,#0c0c0e);--bg2:light-dark(#f4f3f0,#141417);--ink:light-dark(#111,#f2f0ec);--soft:light-dark(#5d5d62,#a6a4a0);--edge:light-dark(#111,#f2f0ec);--card:light-dark(#fff,#18181c);--red:#d93216}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 "Zen Kaku Gothic New",system-ui,sans-serif;overflow-x:clip}
a{color:inherit}.d{font-family:"Dela Gothic One","Arial Black",sans-serif;font-weight:400}
.wrap{max-width:1100px;margin:0 auto;padding:0 max(16px,4vw)}
nav{border-bottom:3px solid var(--edge)}nav .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;height:62px}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none;font-size:24px}.logo svg{width:34px;height:34px;transform:rotate(-6deg)}
@media(max-width:420px){.hide-sm{display:none}}.navlink{white-space:nowrap;font-weight:700;text-decoration:none;border:2.5px solid var(--edge);border-radius:999px;padding:6px 16px}
.crumb{font-size:14px;color:var(--soft);margin:22px 0 10px}.crumb a{color:var(--soft)}
.hero{display:grid;grid-template-columns:minmax(0,280px) minmax(0,1fr);gap:clamp(20px,4vw,48px);align-items:start;margin-bottom:30px}
.cover{aspect-ratio:2/3;border:4px solid var(--edge);box-shadow:10px 10px 0 var(--edge);overflow:hidden;position:relative}
.trl{display:inline-flex;align-items:center;gap:8px;font-weight:900;background:#cc0029;color:#fff!important;text-decoration:none;border:3px solid var(--edge);border-radius:999px;padding:10px 18px;box-shadow:4px 4px 0 var(--edge);transition:transform .15s}.trl:hover{transform:translate(-2px,-2px)}
.rtw{display:flex;align-items:center;gap:2px;margin:-4px 0 14px;flex-wrap:wrap}.rtl{font-weight:700;font-size:14px;margin-right:6px}.rtw button{font-size:30px;line-height:1;background:none;border:0;cursor:pointer;color:#b8b8b8;padding:2px 3px;transition:transform .15s}.rtw button.on{color:#f2a900;text-shadow:0 1px 0 #7a5500}.rtw button:hover{transform:scale(1.2)}.rtm{font-weight:800;font-size:14px;margin-left:8px}.rtv{margin-left:auto;font-weight:800;font-size:14px}.cmtgo{font:inherit;font-weight:800;border:3px solid var(--edge,#111);border-radius:12px;padding:11px 16px;background:var(--red,#d93216);color:#fff;cursor:pointer}
.shw{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0}.shl{font-weight:700;font-size:14px;opacity:.8;width:100%}.shw button{font:inherit;font-weight:800;font-size:14px;border:2px solid var(--edge);border-radius:999px;padding:7px 13px;background:var(--bg);color:inherit;cursor:pointer}.shw button.on{background:var(--red);border-color:var(--red);color:#fff}.shme{font-weight:900;font-size:14px}.shme[hidden]{display:none}
.yt{margin-top:22px}.ytf{position:relative;display:block;width:100%;max-width:720px;aspect-ratio:16/9;padding:0;border:3px solid var(--edge);border-radius:12px;overflow:hidden;cursor:pointer;background:#000}.ytf img{width:100%;height:100%;object-fit:cover;display:block}.ytf span{position:absolute;inset:0;margin:auto;width:84px;height:58px;border-radius:16px;background:#ff0033;color:#fff;font-size:28px;display:grid;place-items:center}
.yt iframe{width:100%;max-width:720px;aspect-ratio:16/9;border:3px solid var(--edge);border-radius:12px;display:block}
@media(prefers-reduced-motion:no-preference){
.hero .cover{animation:cvfloat 6s ease-in-out infinite}.hero .cover svg{animation:cvzoom 14s ease-in-out infinite alternate}
.hero .cover::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%);transform:translateX(-120%);animation:cvshine 5s ease-in-out 1s infinite;pointer-events:none}
.grid a:hover .cv svg,.rank .cv:hover svg{transform:scale(1.07)}.grid .cv svg,.rank .cv svg{transition:transform .4s}
@keyframes cvfloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(-1deg)}}@keyframes cvzoom{from{transform:scale(1)}to{transform:scale(1.08)}}@keyframes cvshine{0%,60%{transform:translateX(-120%)}80%,100%{transform:translateX(120%)}}}.cover svg{width:100%;height:100%;display:block}
h1{font-size:clamp(30px,4.6vw,48px);line-height:1.06;margin:0 0 14px;text-wrap:balance}h1 span{color:var(--red)}
h2{font-size:clamp(22px,2.6vw,28px);line-height:1.1;margin:38px 0 12px}
.facts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px;padding:0;list-style:none}.facts li{border:2px solid var(--edge);border-radius:8px;padding:3px 11px;font-size:14px;font-weight:700;background:var(--card)}
.lede{font-size:19px;margin:0 0 14px}
.plats{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin:0;padding:0;list-style:none}
.btn{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:62px;padding:10px 16px;border:3px solid var(--edge);border-radius:12px;background:var(--card);font-weight:900;text-decoration:none;transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translate(-2px,-2px);box-shadow:4px 4px 0 var(--edge)}.btn.red{background:var(--red);color:#fff}
.btn small{display:block;font-weight:500;font-size:12px}
.box{border:3px solid var(--edge);border-radius:16px;background:var(--bg2);padding:20px 22px}
.disc{font-size:13px;color:var(--soft);margin:10px 0 0}
details{border-bottom:2px solid var(--edge);padding:12px 0}summary{font-weight:900;cursor:pointer;font-size:18px}details p{margin:8px 0 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 16px;margin:0;padding:0;list-style:none}
.grid a{text-decoration:none;display:block}.grid .cv{aspect-ratio:2/3;border:3px solid var(--edge);overflow:hidden;transition:transform .25s,box-shadow .25s}.grid .cv svg{width:100%;height:100%;display:block}
.grid a:hover .cv{transform:translate(-3px,-4px);box-shadow:6px 6px 0 var(--red)}.grid b{display:block;margin-top:8px;line-height:1.25}.grid small{color:var(--soft)}
.rank{display:grid;grid-template-columns:110px minmax(0,1fr);gap:20px;align-items:start;padding:20px 0;border-bottom:2px solid var(--edge)}
.rank .cv{aspect-ratio:2/3;border:3px solid var(--edge);overflow:hidden}.rank .cv svg{width:100%;height:100%;display:block}
.rank h2{margin:0 0 6px;font-size:24px}.rank p{margin:0 0 8px}.rank a.more{font-weight:900;color:var(--red)}
.ad:not(.on){display:none}.ad{display:grid;place-items:center;border:2px dashed var(--soft);color:var(--soft);font-size:13px;min-height:90px;margin:34px 0;border-radius:10px}
footer{background:#0c0c0e;color:#cfcdc8;margin-top:60px;border-top:4px solid var(--red);font-size:14px}footer .wrap{padding:30px max(16px,4vw)}footer a{color:#fff}
.links{columns:3 180px;padding:0;list-style:none;font-size:14px}.links li{margin:0 0 6px}
@media(max-width:640px){.navlink{padding:5px 11px;font-size:14px}.hero{grid-template-columns:1fr}.cover{max-width:220px}.rank{grid-template-columns:80px minmax(0,1fr)}}`;

const MARK = `<svg aria-hidden="true" viewBox="0 0 40 40"><rect x="2" y="2" width="36" height="36" rx="8" fill="#d93216" stroke="#111" stroke-width="3"/><path d="M11 29V11h6v18zM20 29V11h5q8 0 8 9t-8 9z" fill="#fff"/><path d="M24 16v8q3 0 3-4t-3-4z" fill="#d93216"/></svg>`;

function page({ title, desc, url, rel, body, jsonld, og, bodyAttrs, lang, alternates }) {
  const ogImg = og && hasOg(og) ? SITE + 'og/' + og + '.jpg' : SITE + 'og/home.jpg';
  return `<!DOCTYPE html>
<html lang="${lang || 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${alternates ? Object.entries(alternates).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${alternates.en}">` : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="Inkdex">
<meta property="og:image" content="${ogImg}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ogImg}">
<link rel="manifest" href="${rel}manifest.webmanifest"><link rel="icon" href="${rel}icons/icon-192.png"><link rel="apple-touch-icon" href="${rel}icons/icon-192.png">
${CONFIG.goatcounter ? `<script data-goatcounter="https://${CONFIG.goatcounter}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` : ''}
<meta name="theme-color" content="#d93216">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>${CSS}</style>
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body${bodyAttrs || ''}>
<nav><div class="wrap"><a class="logo d" href="${rel}">${MARK}Inkdex</a><span style="display:flex;gap:8px"><a class="navlink" href="${rel}play/">🎮 Play</a><a class="navlink hide-sm" href="${rel}creators/">Creator Corner</a><a class="navlink" href="${rel}#browse">Browse</a></span></div></nav>
<main class="wrap">
${body}
</main>
<footer><div class="wrap">
<p><b>Inkdex</b> is a manga discovery guide. We never host chapters of published series: every series links to official apps, publishers and stores, so creators get paid. Creator Corner hosts only original work shared by its own creators.</p>
<p>Some store links are affiliate links. If you buy through them we may earn a commission at no extra cost to you. As an Amazon Associate we earn from qualifying purchases.</p>
<p>Cover illustrations are original artwork made for Inkdex. Series titles belong to their creators and publishers.</p>
<p>Inkdex is free and run by one person. Found something good? <a class="tipbtn" href="${CONFIG.cashapp}" rel="noopener" target="_blank">💸 Tip on Cash App</a></p>
<p><a href="${rel}anime-to-manga/">Anime to manga guides</a> · <a href="${rel}tier-list/">Tier list maker</a> · <a href="${rel}studio/">Make a comic</a> · <a href="${rel}me/">⭐ My Inkdex</a> · <a href="${rel}wrapped/">🎁 Manga Wrapped</a> · <a href="${rel}daily/">🎯 Daily manga game</a> · <a href="${rel}hero-quiz/">Which manga hero are you?</a> · <a href="${rel}taste-quiz/">Manga taste quiz</a> · <a href="${rel}higher-lower/">Higher or Lower</a> · <a href="${rel}leaderboard/">🏆 Leaderboard</a> · <a href="${rel}emoji/">Emoji manga puzzle</a> · <a href="${rel}vote/">🗳️ Manga of the Month</a> · <a href="${rel}play/">🎮 All games</a> · <a href="${rel}roulette/">🎰 Manga roulette</a> · <a href="${rel}advent/">🎄 Advent calendar</a> · <a href="${rel}bingo/">🟩 Manga bingo</a> · <a href="${rel}reading-order/">📚 Reading orders</a> · <a href="${rel}vs/">⚔️ Manga vs manga</a> · <a href="${rel}es/" hreflang="es">Español</a> · <a href="${rel}pt/" hreflang="pt-BR">Português</a> · <a href="#" data-install>📲 Get the app</a> · <a href="${rel}my-data/">💾 Save my data</a> · <a href="${rel}completed-manga/">Completed manga</a> · <a href="${rel}short-manga/">Short manga</a> · <a href="${rel}how-long-to-read/">How long to read</a> · <a href="${rel}gifts/">Manga gift guide</a> · <a href="${rel}gift-finder/">🎁 Gift finder</a> · <a href="${rel}releases/">📅 Release calendar</a> · <a href="${rel}news/">📰 Manga news</a> · <a href="${rel}new/">New this season</a> · <a href="${rel}creators/">Creator Corner</a> · <a href="${rel}privacy/">Privacy</a> · <a href="${rel}terms/">Terms</a> · <a href="${rel}takedown/">Copyright &amp; takedowns</a>${CONFIG.kofi ? ` · <a href="https://ko-fi.com/${CONFIG.kofi}" rel="noopener" target="_blank">Support Inkdex ☕</a>` : ''}</p>
</div></footer>
<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('${rel}sw.js').catch(()=>{});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})</script><script src="${rel}install.js" defer></script>
</body>
</html>
`;
}

const card = (m, rel) => `<li><a href="${rel}manga/${m.slug}/"><div class="cv">${art(m)}</div><b>${esc(m.title)}</b><small>${esc([m.year, m.genres[0]].filter(Boolean).join(' · '))}</small></a></li>`;
const similar = m => OFF.filter(x => x !== m && x.genres.some(g => m.genres.includes(g)))
  .sort((a, b) => b.genres.filter(g => m.genres.includes(g)).length - a.genres.filter(g => m.genres.includes(g)).length).slice(0, 8);

let RO_MAP = {}, VS_MAP = {};
function seriesPage(m) {
  const g0 = m.genres.find(x => GENRES.includes(x)) || m.genres[0];
  const url = SITE + 'manga/' + m.slug + '/', rel = '../../';
  const pub = PUBNAME[m.pub] || '';
  const g = m.genres.map(x => x.toLowerCase());
  const statusLine = m.status === 'Finished' ? (m.vols ? `The story is complete in ${m.vols} volumes.` : 'The story is complete.') : m.status === 'Ongoing' ? 'It is still being serialized, with new chapters on the way.' : m.status === 'Hiatus' ? 'The series is currently on hiatus.' : '';
  const intro = `${m.title} is ${article(g[0])} ${list(g.slice(0, 3))} manga by ${list(m.author.split(/,\s*/))}, first published in ${m.year}${pub ? ' by ' + pub : ''}. ${statusLine}`;
  const plats = platforms(m), official = plats.filter(p => p.cls === 'red' && !/^Find/.test(p.n));
  const where = official.length ? `You can read ${m.title} legally on ${list(official.map(p => p.n))}. You can also buy the volumes in print or digital from Amazon or BOOK☆WALKER.` : `${m.title} is sold in print and digital volumes through stores such as Amazon and BOOK☆WALKER. Check the publisher for official reading apps in your region.`;
  const faqs = [
    [`Where can I read ${m.title} legally?`, where],
    [`Is ${m.title} finished?`, m.status === 'Finished' ? `Yes. ${statusLine}` : m.status === 'Ongoing' ? `No. ${statusLine}` : m.status === 'Hiatus' ? `It isn't finished: the series is currently on hiatus.` : `Check the official publisher for the latest status of ${m.title}.`],
    [`What is ${m.title} about?`, m.blurb],
    [`What should I read after ${m.title}?`, `If you like ${m.title}, try ${list(similar(m).slice(0, 3).map(x => x.title))}.`],
  ];
  if (m.vols && m.status === 'Finished') faqs.splice(2, 0, [`How many volumes does ${m.title} have?`, `${m.title} has ${m.vols} volume${m.vols === 1 ? '' : 's'} in its original Japanese edition.`]);
  if (readHours(m)) faqs.splice(3, 0, [`How long does it take to read ${m.title}?`, readTimeText(m)]);
  if (m.pub === 'shueisha') faqs.splice(1, 0, [`Can I read ${m.title} for free?`, `Shueisha's official MANGA Plus app offers free chapters for many of its series, often including the first and latest chapters. Availability depends on your region.`]);
  const title = `Where to Read ${m.title} Legally | Inkdex`;
  const desc = `${m.title} (${m.year}) by ${m.author}: where to read it legally, how many volumes there are, and what to read next. ${m.blurb}`.slice(0, 300);
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / ${GENRES.includes(g0) ? `<a href="${rel}genre/${slug(g0)}/">${esc(g0)}</a>` : `<a href="${rel}manga/">All series</a>`} / ${esc(m.title)}</p>
<div class="hero"><div class="cover">${art(m)}</div><div>
<h1 class="d">Where to read <span>${esc(m.title)}</span> legally</h1>
<ul class="facts">${[m.author && 'By ' + m.author, m.year && 'Since ' + m.year, m.status, m.vols ? m.vols + (m.vols === 1 ? ' volume' : ' volumes') : '', pub, readersOf(m) ? readersOf(m).toLocaleString('en-US') + ' readers' : ''].filter(Boolean).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
<p class="lede">${esc(m.blurb)}</p>
<p>${esc(intro)}</p>
${ytId(m) ? '' : trailerBlock(m)}
<div class="shw" data-id="${m.id}"><span class="shl">Add to my shelf:</span><button type="button" data-s="reading">📖 Reading</button><button type="button" data-s="plan">🗓️ Plan to read</button><button type="button" data-s="done">✅ Completed</button><a href="${rel}me/" class="shme" hidden>⭐ My Inkdex →</a></div>
<script>(()=>{const w=document.querySelector('.shw'),id=w.dataset.id,J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const paint=()=>{const sh=J('inkdex.shelf')||{},cur=sh[id]&&sh[id].s;w.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s===cur));w.querySelector('.shme').hidden=!cur;w.querySelector('.shl').textContent=cur?'On your shelf:':'Add to my shelf:'};
w.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const sh=J('inkdex.shelf')||{},sv=J('inkdex.saved')||[];if(sh[id]&&sh[id].s===b.dataset.s)delete sh[id];else{sh[id]={s:b.dataset.s,t:Date.now()};if(!sv.includes(id)){sv.push(id);S('inkdex.saved',sv)}}S('inkdex.shelf',sh);paint()};paint()})()</script>
<div class="rtw" data-id="${m.id}" role="group" aria-label="Your rating for ${esc(m.title)}"><span class="rtl">Your rating:</span>${[1,2,3,4,5].map(n => `<button type="button" data-r="${n}" aria-label="${n} star${n > 1 ? 's' : ''}" aria-pressed="false">★</button>`).join('')}<span class="rtm" aria-live="polite"></span><a class="rtv" href="${rel}vote/?m=${encodeURIComponent(m.title)}">🗳️ Vote Manga of the Month</a></div>
<p class="lang-sw" style="font-size:14px">🌎 <a href="${rel}es/manga/${m.slug}/" hreflang="es">Español</a> · <a href="${rel}pt/manga/${m.slug}/" hreflang="pt-BR">Português</a></p>
<script>(()=>{const w=document.querySelector('.rtw'),id=w.dataset.id,K='inkdex.ratings',W=['','Not for me','It was okay','Good','Great','All-time favorite'];let R={};try{R=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const paint=v=>{const cur=R[id]||0;w.querySelectorAll('[data-r]').forEach(b=>{const n=+b.dataset.r;b.classList.toggle('on',n<=(v||cur));b.setAttribute('aria-pressed',n===cur)});w.querySelector('.rtm').textContent=(v||cur)?W[v||cur]:'Tap a star'};
w.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;const n=+b.dataset.r;if(R[id]===n)delete R[id];else R[id]=n;try{localStorage.setItem(K,JSON.stringify(R))}catch(e){}paint()});
w.addEventListener('mouseover',e=>{const b=e.target.closest('[data-r]');if(b)paint(+b.dataset.r)});w.addEventListener('mouseleave',()=>paint());paint()})()</script>
</div></div>
${ytId(m) ? trailerBlock(m) : ''}
<div class="box"><h2 class="d" style="margin-top:0">Official ways to read</h2><ul class="plats">${plats.map(p => `<li><a class="btn ${p.cls}" href="${esc(p.u)}" target="_blank" rel="${p.rel}"><span>${esc(p.n)}<small>${esc(p.s)}</small></span><span aria-hidden="true">↗</span></a></li>`).join('')}</ul><p class="disc">Store links may be affiliate links. Reading through official sources supports the creator.</p></div>
${VS_MAP[m.title] ? `<div class="box" style="margin-top:22px"><h2 class="d" style="margin-top:0">⚔️ Compare</h2><p style="margin:0">${VS_MAP[m.title].map(([o, u]) => `<a href="${rel}${u}">${esc(m.title)} vs ${esc(o.title)}</a>`).join(' · ')}</p></div>` : ''}${RO_MAP[m.title] ? `<div class="box" style="margin-top:22px"><h2 class="d" style="margin-top:0">📚 Reading order</h2><p style="margin:0">${esc(m.title)} has sequels, prequels or parts. <a href="${rel}${RO_MAP[m.title]}">See the ${esc(m.title)} reading order →</a></p></div>` : ''}
${guideOf(m) ? `<div class="box" style="margin-top:22px"><h2 class="d" style="margin-top:0">Watched the anime?</h2><p class="lede" style="margin:0 0 10px">${guideOf(m).full ? `The anime covers the whole manga. <b>Read from chapter 1</b> for the original version.` : `The anime ends at ${esc(guideOf(m).ends)}. <b>Start the manga at chapter ${guideOf(m).start}</b>${guideOf(m).volume ? ` (volume ${guideOf(m).volume})` : ''}.`}</p><p style="margin:0"><a href="${rel}anime-to-manga/${m.slug}/"><b>Full anime-to-manga guide →</b></a></p></div>` : ''}
<div class="ad">Ad space</div>
<h2 class="d">${esc(m.title)}: common questions</h2>
${faqs.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
${seriesComments()}
<h2 class="d">If you like ${esc(m.title)}</h2>
<ul class="grid">${similar(m).map(x => card(x, rel)).join('')}</ul>
<h2 class="d">Browse by genre</h2>
<ul class="links">${m.genres.filter(x => GENRES.includes(x)).map(x => `<li><a href="${rel}genre/${slug(x)}/">Best ${esc(x.toLowerCase())} manga</a></li>`).join('')}<li><a href="${rel}manga/">All series A to Z</a></li><li><a href="${rel}how-long-to-read/">How long to read every manga</a></li>${LIKE.includes(m) ? `<li><a href="${rel}manga-like/${m.slug}/">More manga like ${esc(m.title)}</a></li>` : ''}</ul>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BookSeries', name: m.title, author: m.author.split(/,\s*/).map(n => ({ '@type': 'Person', name: n })), datePublished: String(m.year), genre: m.genres, description: m.blurb, ...(pub ? { publisher: { '@type': 'Organization', name: pub } } : {}), url },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Inkdex', SITE], [GENRES.includes(g0) ? g0 : 'All series', GENRES.includes(g0) ? SITE + 'genre/' + slug(g0) + '/' : SITE + 'manga/'], [m.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }
  ];
  return page({ title, desc, url, rel, body, jsonld, og: m.slug, alternates: { en: url, es: SITE + 'es/manga/' + m.slug + '/', 'pt-BR': SITE + 'pt/manga/' + m.slug + '/' } });
}

function genrePage(gn) {
  const items = OFF.filter(m => m.genres.includes(gn)), url = SITE + 'genre/' + slug(gn) + '/', rel = '../../';
  const year = new Date().getFullYear();
  const title = `Best ${gn} Manga to Read in ${year} | Inkdex`;
  const desc = `${items.length} of the best ${gn.toLowerCase()} manga, from ${items[0].title} to ${items[items.length - 1].title}, with where to read each one legally.`;
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / ${esc(gn)}</p>
<h1 class="d">The best <span>${esc(gn.toLowerCase())}</span> manga to read in ${year}</h1>
<p class="lede">${items.length} standout ${esc(gn.toLowerCase())} series, each with a short pitch and links to read it through official apps and stores.</p>
${items.map((m, i) => `<div class="rank"><a href="${rel}manga/${m.slug}/" class="cv" aria-label="${esc(m.title)}">${art(m)}</a><div><h2 class="d">${i + 1}. <a href="${rel}manga/${m.slug}/">${esc(m.title)}</a></h2><p><small>${esc([m.author, m.year, m.status, m.vols ? m.vols + (m.vols === 1 ? ' volume' : ' volumes') : ''].filter(Boolean).join(' · '))}</small></p><p>${esc(m.blurb)}</p><a class="more" href="${rel}manga/${m.slug}/">Where to read ${esc(m.title)} →</a></div></div>`).join('\n')}
<div class="ad">Ad space</div>
<h2 class="d">More genres</h2>
<ul class="links">${LISTS.map(x => `<li><a href="${rel}${x.slug}/">${esc(x.h)} ${esc(x.hl)}</a></li>`).join('')}${GENRES.filter(x => x !== gn).map(x => `<li><a href="${rel}genre/${slug(x)}/">Best ${esc(x.toLowerCase())} manga</a></li>`).join('')}</ul>`;
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'ItemList', name: title, itemListElement: items.map((m, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + 'manga/' + m.slug + '/', name: m.title })) }];
  return page({ title, desc, url, rel, body, jsonld });
}

function indexPage() {
  const url = SITE + 'manga/', rel = '../';
  const sorted = [...OFF].sort((a, b) => a.title.localeCompare(b.title));
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / All series</p>
<h1 class="d">Every series, <span>A to Z</span></h1>
<p class="lede">All ${OFF.length} manga in the Inkdex guide, with where to read each one legally.</p>
<ul class="grid">${sorted.map(m => card(m, rel)).join('')}</ul>
<h2 class="d">Popular lists</h2>
<ul class="links">${LISTS.map(x => `<li><a href="${rel}${x.slug}/">${esc(x.h)} ${esc(x.hl)}</a></li>`).join('')}</ul>
<h2 class="d">Browse by genre</h2>
<ul class="links">${GENRES.map(x => `<li><a href="${rel}genre/${slug(x)}/">Best ${esc(x.toLowerCase())} manga</a></li>`).join('')}</ul>`;
  return page({ title: 'All Manga Series A to Z: Where to Read Legally | Inkdex', desc: `Browse all ${OFF.length} manga series in the Inkdex guide and find official, legal places to read each one.`, url, rel, body, jsonld: [] });
}

// ===== Search-friendly list pages ("completed manga", "short manga", ...) =====
const YEAR = new Date().getFullYear();
// Reading time: a manga volume takes most people 35-55 minutes, so ~45 minutes is the estimate.
const MIN_PER_VOL = 45;
const readHours = m => m.vols ? Math.max(1, Math.round(m.vols * MIN_PER_VOL / 60)) : 0;
const readTimeText = m => { const h = readHours(m); if (!h) return ''; const days = Math.max(1, Math.round(h / 2)); return m.vols <= 2 ? `About ${m.vols * MIN_PER_VOL} minutes: ${m.vols === 1 ? 'one volume' : 'two volumes'}, perfect for one sitting.` : `About ${h} hours for all ${m.vols} volumes, at roughly ${MIN_PER_VOL} minutes a volume. Reading 2 hours a day, that's ${days} day${days > 1 ? 's' : ''}${h >= 60 ? ` (around ${Math.round(days / 7)} weeks)` : ''}.`; };
const byReaders = (a, b) => readersOf(b) - readersOf(a) || a.year - b.year;
const LISTS = [
  { slug: 'completed-manga', h: 'Completed manga', hl: 'to binge', title: `The Best Completed Manga to Binge (${YEAR}) | Inkdex`,
    items: OFF.filter(m => m.status === 'Finished').sort(byReaders),
    lede: n => `${n} finished manga with a real ending, so you never have to wait for the next chapter. Ranked by how many readers follow them, with legal places to read each one.`,
    faq: n => [['What is the best completed manga?', `Some of the most-read finished manga are ${list(OFF.filter(m => m.status === 'Finished').sort(byReaders).slice(0, 4).map(m => m.title))}.`], ['Why read a completed manga?', 'You can read the whole story at your own pace with no cliffhanger waits, and you already know it has an ending.']] },
  { slug: 'short-manga', h: 'Short manga', hl: 'you can finish in a weekend', title: `Short Manga You Can Finish in a Weekend (12 Volumes or Less) | Inkdex`,
    items: OFF.filter(m => m.status === 'Finished' && m.vols && m.vols <= 12).sort((a, b) => a.vols - b.vols || byReaders(a, b)),
    lede: n => `${n} complete manga that are 12 volumes or shorter. Great first manga, great for a weekend, and every one has a proper ending.`,
    faq: n => [['What is a good short manga to start with?', `Try ${list(OFF.filter(m => m.status === 'Finished' && m.vols && m.vols <= 12).sort(byReaders).slice(0, 3).map(m => `${m.title} (${m.vols} volume${m.vols > 1 ? 's' : ''})`))}.`], ['How long does it take to read a 10-volume manga?', 'Most people read a volume in about 30 to 60 minutes, so a 10-volume series takes roughly a weekend.']] },
  { slug: 'ongoing-manga', h: 'Ongoing manga', hl: 'to read right now', title: `The Best Ongoing Manga to Read Right Now (${YEAR}) | Inkdex`,
    items: OFF.filter(m => m.status === 'Ongoing').sort(byReaders),
    lede: n => `${n} manga that are still coming out, so you can catch up and read new chapters as they drop. Many have free official chapters.`,
    faq: n => [['What is the most popular ongoing manga?', `Popular ongoing series include ${list(OFF.filter(m => m.status === 'Ongoing').sort(byReaders).slice(0, 4).map(m => m.title))}.`], ['Where can I read new chapters legally?', "Shueisha's MANGA Plus and VIZ's Shonen Jump app post many new chapters free on release day. Each series page lists its official apps."]] },
  { slug: 'new-manga', h: 'Best new manga', hl: `of the last 10 years`, title: `The Best New Manga Since ${YEAR - 10} | Inkdex`,
    items: OFF.filter(m => m.year >= YEAR - 10).sort(byReaders),
    lede: n => `${n} standout manga that started in ${YEAR - 10} or later. The modern hits everyone is talking about, with legal places to read each one.`,
    faq: n => [['What are the best recent manga?', `Big recent hits include ${list(OFF.filter(m => m.year >= YEAR - 10).sort(byReaders).slice(0, 4).map(m => m.title))}.`]] },
];
function listPage(L) {
  const rel = '../', url = SITE + L.slug + '/', items = L.items, faq = L.faq(items.length);
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / ${esc(L.h)}</p>
<h1 class="d">${esc(L.h)} <span>${esc(L.hl)}</span></h1>
<p class="lede">${esc(L.lede(items.length))}</p>
${items.map((m, i) => `<div class="rank"><a href="${rel}manga/${m.slug}/" class="cv" aria-label="${esc(m.title)}">${art(m)}</a><div><h2 class="d">${i + 1}. <a href="${rel}manga/${m.slug}/">${esc(m.title)}</a></h2><p><small>${esc([m.author, m.year, m.status, m.vols ? m.vols + (m.vols === 1 ? ' volume' : ' volumes') : '', readersOf(m) ? readersOf(m).toLocaleString('en-US') + ' readers' : ''].filter(Boolean).join(' · '))}</small></p><p>${esc(m.blurb)}</p><a class="more" href="${rel}manga/${m.slug}/">Where to read ${esc(m.title)} →</a></div></div>${i === 4 ? '<div class="ad">Ad space</div>' : ''}`).join('\n')}
<h2 class="d">Questions</h2>
${faq.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
<h2 class="d">More lists</h2>
<ul class="links">${LISTS.filter(x => x !== L).map(x => `<li><a href="${rel}${x.slug}/">${esc(x.h)} ${esc(x.hl)}</a></li>`).join('')}${GENRES.slice(0, 6).map(x => `<li><a href="${rel}genre/${slug(x)}/">Best ${esc(x.toLowerCase())} manga</a></li>`).join('')}<li><a href="${rel}manga/">All series A to Z</a></li></ul>`;
  return page({ title: L.title, desc: L.lede(items.length).slice(0, 300), url, rel, body, jsonld: [
    { '@context': 'https://schema.org', '@type': 'ItemList', name: L.h + ' ' + L.hl, itemListElement: items.map((m, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + 'manga/' + m.slug + '/', name: m.title })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

function howLongPage() {
  const rel = '../', url = SITE + 'how-long-to-read/', items = OFF.filter(m => readHours(m)).sort((a, b) => readHours(a) - readHours(b) || a.title.localeCompare(b.title));
  const band = (lo, hi) => items.filter(m => readHours(m) >= lo && readHours(m) <= hi);
  const BANDS = [['⚡ One sitting (under 2 hours)', 0, 1], ['🌙 A weekend (2 to 10 hours)', 2, 10], ['📅 A week or two (11 to 25 hours)', 11, 25], ['🏔️ Epic reads (over 25 hours)', 26, 9999]];
  const row = m => `<tr><td><a href="${rel}manga/${m.slug}/">${esc(m.title)}</a></td><td>${m.vols}</td><td><b>${readHours(m) < 2 ? m.vols * MIN_PER_VOL + ' min' : '~' + readHours(m) + ' h'}</b></td></tr>`;
  const faq = [['How long does it take to read a manga volume?', `Most people read a volume in 35 to 55 minutes. We use ${MIN_PER_VOL} minutes as the estimate.`],
    ['What is the longest manga to read?', `Of the finished series on Inkdex, ${items[items.length - 1].title} takes the longest, at about ${readHours(items[items.length - 1])} hours.`],
    ['What manga can I finish in one day?', `Try ${list(band(0, 8).slice(-4).map(m => m.title))}. Each takes under 8 hours.`]];
  const body = `<style>.hl{width:100%;border-collapse:collapse;margin:0 0 22px}.hl th,.hl td{text-align:left;padding:9px 8px;border-bottom:1px solid color-mix(in srgb,var(--ink,#111) 15%,transparent)}.hl th{font-size:13px;text-transform:uppercase;letter-spacing:.04em}.hl td:nth-child(2),.hl td:nth-child(3),.hl th:nth-child(2),.hl th:nth-child(3){text-align:right;white-space:nowrap}</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / How long to read</p>
<h1 class="d">How long does it take to <span>read</span> each manga?</h1>
<p class="lede">Reading times for ${items.length} manga, from one-sitting stories to epic adventures. Estimates use about ${MIN_PER_VOL} minutes per volume, which is typical for most readers.</p>
${BANDS.map(([h, lo, hi]) => { const b = band(lo, hi); return b.length ? `<h2 class="d">${h}</h2><table class="hl"><thead><tr><th>Manga</th><th>Volumes</th><th>Time</th></tr></thead><tbody>${b.map(row).join('')}</tbody></table>` : ''; }).join('\n')}
<h2 class="d">Questions</h2>
${faq.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
<h2 class="d">More lists</h2><ul class="links">${LISTS.map(x => `<li><a href="${rel}${x.slug}/">${esc(x.h)} ${esc(x.hl)}</a></li>`).join('')}</ul>`;
  return page({ title: `How Long Does It Take to Read Popular Manga? (${items.length} Series) | Inkdex`, desc: `Reading times for ${items.length} manga, from one-sitting reads to ${items[items.length - 1].title}. Find a manga you can finish tonight, this weekend or this month.`, url, rel, body, jsonld: [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
LIKE = OFF.filter(m => likeList(m).length >= 5);
['manga-like', 'anime-to-manga'].forEach(d => fs.rmSync(path.join(root, d), { recursive: true, force: true }));
fs.rmSync(path.join(root, 'manga'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'genre'), { recursive: true, force: true });
const RO = require('./reading-order.js')({ OFF, page, esc, SITE, CONFIG, write, path, root, art });
RO_MAP = RO.map;
const VS = require('./versus.js')({ OFF, page, esc, SITE, CONFIG, write, path, root, NO_ANIME, PUBNAME, readHours });
VS_MAP = VS.map;
OFF.forEach(m => write(path.join(root, 'manga', m.slug, 'index.html'), seriesPage(m)));
GENRES.forEach(g => write(path.join(root, 'genre', slug(g), 'index.html'), genrePage(g)));
write(path.join(root, 'manga', 'index.html'), indexPage());
LISTS.forEach(L => write(path.join(root, L.slug, 'index.html'), listPage(L)));
write(path.join(root, 'how-long-to-read', 'index.html'), howLongPage());

// ===== Creator Corner: original works posted by their creators =====
const SUBMIT = 'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new?template=submit-manga.yml';
const WORKS = JSON.parse(fs.readFileSync(path.join(root, 'community', 'works.json'), 'utf8'));
// Boosts: a creator's `/boost` puts a series on top of every feed for 24 hours. Pages also
// re-check expiry in the browser, so a boost drops off on time even between rebuilds.
const BOOST_MS = 24 * 3600 * 1000, NOW = Date.now();
const boostEnd = w => w.boostedAt ? Date.parse(w.boostedAt) + BOOST_MS : 0;
const boosted = w => boostEnd(w) > NOW;
const feed = ws => ws.map((w, i) => [w, i]).sort(([a, ia], [b, ib]) => (boosted(b) - boosted(a)) || (boosted(a) ? boostEnd(b) - boostEnd(a) : 0) || ib - ia).map(([w]) => w);
const FEED = feed(WORKS);
const CC_CSS = `.wk{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:22px 16px;margin:0;padding:0;list-style:none}
.wk a{text-decoration:none;display:block}.wk img{width:100%;height:auto;aspect-ratio:2/3;object-fit:cover;border:3px solid var(--edge);display:block;transition:transform .25s,box-shadow .25s;background:var(--bg2)}
.wk a:hover img{transform:translate(-3px,-4px);box-shadow:6px 6px 0 var(--red)}.wk b{display:block;margin-top:8px;line-height:1.25}.wk small{color:var(--soft)}
.tag{display:inline-block;font-size:12px;font-weight:900;border:2px solid var(--edge);border-radius:6px;padding:1px 7px;margin-left:6px;vertical-align:2px}
.rules{counter-reset:r;list-style:none;padding:0;margin:0;display:grid;gap:12px}.rules li{counter-increment:r;position:relative;padding:14px 16px 14px 60px;border:3px solid var(--edge);border-radius:12px;background:var(--card)}
.rules li::before{content:counter(r);position:absolute;left:14px;top:12px;width:32px;height:32px;border-radius:50%;background:var(--red);color:#fff;display:grid;place-items:center;font-weight:900}
.rules b{display:block}.cta{display:inline-flex;align-items:center;gap:10px;background:var(--red);color:#fff;font-weight:900;font-size:18px;text-decoration:none;border:3px solid var(--edge);border-radius:999px;padding:12px 26px;box-shadow:5px 5px 0 var(--edge);transition:transform .15s,box-shadow .15s}
.cta:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--edge)}
.chap{list-style:none;padding:0;margin:0;display:grid;gap:10px}.chap a{display:flex;justify-content:space-between;border:3px solid var(--edge);border-radius:12px;padding:14px 18px;font-weight:900;text-decoration:none;background:var(--card)}.chap a:hover{background:var(--red);color:#fff}
.reader{max-width:820px;margin:0 auto;display:grid;gap:0}.reader img{width:100%;height:auto;display:block;background:var(--bg2)}
.rnav{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;max-width:820px;margin:20px auto}.rnav a{font-weight:900;border:3px solid var(--edge);border-radius:999px;padding:8px 18px;text-decoration:none}
.note{font-size:14px;color:var(--soft)}
.howbuy{border:2px solid #f5b400;background:rgba(245,180,0,.12);border-radius:12px;padding:12px 16px;margin:12px 0}.howbuy ol{margin:6px 0 0;padding-left:22px}.howbuy li{margin:4px 0}
.packs{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;list-style:none;padding:0;margin:0 0 12px}.packs a{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:18px 12px;border:3px solid var(--edge);border-radius:16px;background:var(--card);text-decoration:none;box-shadow:5px 5px 0 var(--edge);transition:transform .15s}
.packs a:hover{transform:translate(-2px,-2px)}.packs .cn{font-family:"Dela Gothic One","Arial Black",sans-serif;font-size:30px}.packs b{margin-top:6px;background:var(--red);color:#fff;border-radius:999px;padding:4px 16px}.packs i{position:absolute;top:-12px;right:10px;background:#ffcc00;color:#111;border:2px solid #111;border-radius:6px;font-style:normal;font-weight:900;font-size:12px;padding:1px 8px}`;
// Reader extras, stored only in the visitor's browser: subscriptions, likes, episodes read.
const CC_X_CSS = `.wbtn{display:inline-flex;align-items:center;gap:6px;font-weight:900;border:3px solid var(--edge,#111);border-radius:999px;padding:9px 18px;background:var(--bg);color:inherit;cursor:pointer;font-size:15px;text-decoration:none}
.wbtn.on{background:#d93216;border-color:#d93216;color:#fff}.wacts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.eps{list-style:none;padding:0;margin:0;display:grid;gap:8px}.eps a{display:grid;grid-template-columns:88px 1fr auto;gap:12px;align-items:center;padding:8px;border-radius:12px;background:var(--bg2);text-decoration:none;color:inherit}
.eps img{width:88px;height:62px;object-fit:cover;object-position:top;border-radius:8px;background:#ddd}.eps b{display:block}.eps small{opacity:.7}.eps .rd{font-size:13px;font-weight:700;color:#2bb24c;visibility:hidden}.eps li.read .rd{visibility:visible}.eps li.read a{opacity:.72}
.epsh{display:flex;justify-content:space-between;align-items:center;gap:10px}.epsh button{background:none;border:0;color:inherit;font-weight:700;cursor:pointer;text-decoration:underline}
.rprog{position:fixed;left:0;top:0;height:4px;background:#d93216;width:0;z-index:60;transition:width .1s}
.rbar{white-space:nowrap;position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:6px;align-items:center;background:#111e;color:#fff;border-radius:999px;padding:6px;z-index:55;transition:transform .25s;box-shadow:0 6px 20px #0006;backdrop-filter:blur(6px)}
.rbar.hide{transform:translate(-50%,140%)}.rbar a,.rbar button{color:#fff;background:none;border:0;font-weight:900;font-size:15px;padding:9px 14px;border-radius:999px;text-decoration:none;cursor:pointer}.rbar a:hover,.rbar button:hover{background:#fff2}.rbar .on{color:#ff6b6b}.rbar span{font-size:13px;opacity:.8;padding:0 6px}.rbar .off{opacity:.35;pointer-events:none}
.rend{max-width:820px;margin:26px auto;text-align:center;background:var(--bg2);border-radius:18px;padding:22px}.rend h2{margin:0 0 6px}.rend .wacts{justify-content:center;margin-top:12px}
.bstb{display:none;position:absolute;top:8px;left:8px;background:#ff7a00;color:#fff;font-weight:900;font-size:12px;padding:3px 8px;border-radius:999px;z-index:2;box-shadow:0 2px 6px #0004}.wk li.boosted .bstb,.ccw li.boosted .bstb{display:block}.wk li.boosted>a img{outline:4px solid #ff7a00;outline-offset:-4px}.btag{display:inline-block;font:700 13px system-ui,sans-serif;background:#ff7a00;color:#fff;border-radius:999px;padding:3px 10px;margin-left:8px;vertical-align:middle}.btag[hidden]{display:none}.chal{border:3px solid var(--edge,#111);border-radius:18px;padding:18px 20px;margin:18px 0;background:linear-gradient(135deg,#ffcc0040,#d9321626);box-shadow:5px 5px 0 var(--edge,#111)}.chal[hidden],[data-centries][hidden]{display:none}.chal h2{margin:4px 0 6px}.chk{font-weight:900;font-size:13px;letter-spacing:.04em;text-transform:uppercase}.chb{display:flex;gap:10px;flex-wrap:wrap}.subs[hidden]{display:none}.aitag{display:inline-block;font:700 13px system-ui,sans-serif;background:#9b5de5;color:#fff;border-radius:999px;padding:3px 10px;margin-left:8px;vertical-align:middle}.aib{position:absolute;top:8px;right:8px;background:#9b5de5;color:#fff;font-weight:900;font-size:12px;padding:3px 8px;border-radius:999px;z-index:2}.cmts{max-width:820px;margin:30px auto 0}.prof{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:10px 0 20px}.prof img{width:96px;height:96px;border-radius:50%;border:4px solid var(--edge,#111);background:var(--bg2)}.prof h1{margin:0}.wk li{position:relative}.newb{position:absolute;top:8px;left:8px;background:#d93216;color:#fff;font-weight:900;font-size:12px;padding:3px 8px;border-radius:999px;z-index:2}`;
const CC_X_JS = `<script>(()=>{const K='inkdex.cc';const S=(()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}})();['subs','liked','read','last'].forEach(k=>S[k]=S[k]||{});const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const d=document.body.dataset,slug=d.ccSlug,total=+d.ccTotal||0,ep=+d.ccEp||0;
const subB=document.querySelectorAll('[data-sub]'),likeB=document.querySelectorAll('[data-like]');
const paint=()=>{subB.forEach(b=>{const on=slug in S.subs;b.classList.toggle('on',on);b.innerHTML=on?'✓ Subscribed':'＋ Subscribe'});likeB.forEach(b=>{const on=!!S.liked[slug];b.classList.toggle('on',on);b.innerHTML=(on?'♥':'♡')+(b.dataset.like==='full'?(on?' Liked':' Like'):'')})};
subB.forEach(b=>b.onclick=()=>{if(slug in S.subs)delete S.subs[slug];else S.subs[slug]=total;save();paint()});
likeB.forEach(b=>b.onclick=()=>{S.liked[slug]=!S.liked[slug];if(!S.liked[slug])delete S.liked[slug];save();paint()});
if(slug){paint();if(slug in S.subs)S.subs[slug]=Math.max(S.subs[slug],total);save()}
// Series page: read marks, continue button, sort.
const eps=document.querySelector('.eps');if(eps){const rd=S.read[slug]||[];eps.querySelectorAll('li').forEach(li=>{if(rd.includes(+li.dataset.ep))li.classList.add('read')});const last=S.last[slug];const c=document.querySelector('[data-continue]');if(c&&last&&last<=total){const nxt=rd.includes(last)&&last<total?last+1:last;c.href=nxt+'/';c.textContent='Continue: Episode '+nxt+' →'}
  const sb=document.querySelector('[data-sort]');if(sb)sb.onclick=()=>{[...eps.children].reverse().forEach(li=>eps.appendChild(li));sb.textContent=sb.textContent.includes('Newest')?'Oldest first':'Newest first'}}
// Reader: progress, hide-on-scroll bar, mark as read.
if(ep){S.last[slug]=ep;save();const bar=document.querySelector('.rbar'),pr=document.querySelector('.rprog');let ly=scrollY;const tick=()=>{const h=document.documentElement.scrollHeight-innerHeight,f=h>0?scrollY/h:1;pr.style.width=f*100+'%';if(bar){const dn=scrollY>ly+4,up=scrollY<ly-4,ft=document.querySelector('footer'),inFoot=ft&&ft.getBoundingClientRect().top<innerHeight-40;if(inFoot||dn&&scrollY>200)bar.classList.add('hide');else if(up)bar.classList.remove('hide')}ly=scrollY;if(f>.9){const r=S.read[slug]=S.read[slug]||[];if(!r.includes(ep)){r.push(ep);save()}}};addEventListener('scroll',tick,{passive:true});tick()}
// Boosts: drop expired ones and keep active ones on top.
document.querySelectorAll('[data-feed]').forEach(ul=>{const t=Date.now(),li=[...ul.children],on=l=>+(l.dataset.boost||0)>t;li.forEach(l=>l.classList.toggle('boosted',on(l)));li.map((l,i)=>[l,i]).sort((a,b)=>(on(b[0])-on(a[0]))||(on(a[0])?b[0].dataset.boost-a[0].dataset.boost:0)||a[1]-b[1]).forEach(([l])=>ul.appendChild(l))});
document.querySelectorAll('.btag[data-boost]').forEach(b=>b.hidden=+b.dataset.boost<=Date.now());
// Creator Corner home: subscriptions row with NEW badges.
const sw=document.querySelector('.subs');if(sw){const W=JSON.parse(sw.dataset.works);const mine=W.filter(w=>w.slug in S.subs);if(mine.length){sw.hidden=false;sw.querySelector('ul').innerHTML=mine.map(w=>'<li>'+(w.n>S.subs[w.slug]?'<span class="newb">NEW</span>':'')+'<a href="../community/'+w.slug+'/"><img src="../community/'+w.slug+'/'+w.cover+'" alt="" loading="lazy" width="600" height="900"><b>'+w.title.replace(/[<&]/g,'')+'</b><small>'+w.n+' episode'+(w.n>1?'s':'')+'</small></a></li>').join('')}}
})()</script>`;
const ccPage = o => page({ ...o, body: `<style>${CC_CSS}${CC_X_CSS}</style>` + o.body + CC_X_JS });
const workCard = (w, rel) => `<li${w.boostedAt ? ` data-boost="${boostEnd(w)}"${boosted(w) ? ' class="boosted"' : ''}` : ''}><span class="bstb">🚀 Boosted</span>${w.ai ? '<span class="aib">✨ AI</span>' : ''}<a href="${rel}community/${w.slug}/"><img src="${rel}community/${w.slug}/${w.cover}" alt="${esc(w.title)} cover" loading="lazy" width="600" height="900"><b>${esc(w.title)}</b><small>by ${esc(w.creator)}</small></a></li>`;
const profSlug = w => w.submitter ? w.submitter.toLowerCase() : '';
// Links the creator's name to their Inkdex profile page when we know who submitted it.
const credit = (w, rel = '') => w.submitter && rel ? `<a href="${rel}creators/${profSlug(w)}/">${esc(w.creator)}</a>` : w.creatorLink ? `<a href="${esc(w.creatorLink)}" rel="noopener ugc" target="_blank">${esc(w.creator)}</a>` : esc(w.creator);
const aiTag = w => w.ai ? '<span class="aitag" title="AI helped make this work">✨ AI-assisted</span>' : '';
// Comments under episodes and series use utterances (GitHub issues). Needs the free utterances app installed on the repo.
// Series pages load comments only when asked, so the page stays fast and no third-party script runs until then.
function seriesComments() { return `<section class="cmts" id="talk"><h2 class="d">What readers think</h2><p class="note">Share your take, no spoilers please. Comments use a free GitHub account; rude or spoiler-filled ones get removed.</p><button type="button" class="cmtgo" onclick="const s=document.createElement('script');s.src='https://utteranc.es/client.js';s.async=true;s.crossOrigin='anonymous';s.setAttribute('repo','inkdexmanga/inkdexmanga.github.io');s.setAttribute('issue-term','pathname');s.setAttribute('label','comments');s.setAttribute('theme','preferred-color-scheme');this.after(s);this.remove()">💬 Show comments</button></section>` }
const comments = () => `<section class="cmts"><h2 class="d">Comments</h2><p class="note">Be kind. Comments use a free GitHub account. Rude or spoiler-filled comments get removed.</p><script src="https://utteranc.es/client.js" repo="inkdexmanga/inkdexmanga.github.io" issue-term="pathname" label="comments" theme="preferred-color-scheme" crossorigin="anonymous" async></script></section>`;

const COINS = JSON.parse(fs.readFileSync(path.join(root, 'community', 'coins-config.json'), 'utf8'));
function coinsSection() {
  const packs = COINS.packs.filter(p => p.url);
  if (!packs.length) return `<h2 class="d" id="coins">Coins</h2><p>Posting on Creator Corner is <b>free</b> during our launch. Later, your first publish will stay free and extra series or chapters will use coins.</p>`;
  return `<h2 class="d" id="coins">Coins</h2>
<p>Your <b>first publish is free</b>. After that, each new series or chapter costs <b>${COINS.publishCost} coins</b>. Coins are only spent when your work actually goes live, never on a rejected submission.</p>
${COINS.cashapp ? `<div class="howbuy"><b>How to buy coins (3 steps):</b><ol><li>Tap a pack below to pay on Cash App.</li><li>⚠️ <b>In the payment note ("For"), type your GitHub username.</b> Without it, we can't tell who paid.</li><li>Comment <b>paid</b> on your submission. Your coins are added, usually within a day.</li></ol></div>` : ''}
<ul class="packs">${packs.map((p, i) => `<li><a href="${esc(p.url)}" rel="noopener" target="_blank"><span class="cn">🪙 ${p.coins}</span><span>coins</span><b>$${(p.cents / 100).toFixed(2)}</b>${i === packs.length - 1 && packs.length > 1 ? '<i>Best value</i>' : ''}</a></li>`).join('')}</ul>
<p class="note"><b>Important:</b> ${COINS.cashapp ? `always put your <b>GitHub username</b> in the Cash App note.` : `at checkout, type your <b>GitHub username</b>. That's how the coins reach your account.`} Your balance is shown on your submission. You need to be 18 or older, or have a parent's permission, to buy coins. Coins have no cash value, can't be refunded or transferred, and are only used to publish on Inkdex. Payments are handled securely by ${COINS.cashapp ? 'Cash App' : 'Stripe'}.</p>`;
}

function creatorsPage() {
  const rel = '../', url = SITE + 'creators/';
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / Creator Corner</p>
<h1 class="d">Creator <span>Corner</span></h1>
<p class="lede">Original manga and comics by independent creators, free to read right here on Inkdex. Made something? Share it with readers.</p>
<p><a class="cta" href="${SUBMIT}" rel="noopener" target="_blank">Submit your manga →</a> <a class="cta" href="${rel}studio/" style="background:#111">🎨 No art app? Draw it in Inkdex Studio</a></p>
<section class="subs" hidden data-works="${esc(JSON.stringify(WORKS.map(w => ({ slug: w.slug, title: w.title, cover: w.cover, n: w.chapters.length }))))}"><h2 class="d">Your subscriptions</h2><ul class="wk"></ul></section>
<section class="chal" id="challenge" data-challenge hidden><span class="chk">🏆 Weekly Studio challenge · <span data-c-left></span></span><h2 class="d" data-c-title></h2><p data-c-text></p><p class="chb"><a class="cta" href="${rel}studio/">🎨 Make it in Studio</a> <a class="cta" href="${SUBMIT}" rel="noopener" target="_blank" style="background:#111">Submit your entry</a></p><p class="note">Pick <b>"Yes, it's for this week's challenge"</b> on the submission form. The best entry each week wins a week of free 🚀 boosts. Any length is fine, even one page!</p></section>
<section data-centries hidden><h2 class="d">This week's challenge entries</h2><ul class="wk">${FEED.filter(w => w.challenge).map(w => workCard(w, rel).replace('<li', `<li data-cweek="${w.challenge}"`)).join('')}</ul></section>
<h2 class="d">Read now</h2>
<ul class="wk" data-feed>${FEED.map(w => workCard(w, rel)).join('')}</ul>
<h2 class="d" id="rules">Requirements</h2>
<p>Every submission is checked by hand before it goes live. To be accepted, your work must meet all of these:</p>
<ol class="rules">
<li><b>100% your own original work</b>You wrote and drew it yourself, or with collaborators who agree to it being posted. No fan comics of existing series, no tracing, no reposts of someone else's pages.</li>
<li><b>AI is OK, but label it</b>You can draw everything yourself or use AI tools like the one in <a href="${rel}studio/">Inkdex Studio</a>. If AI helped, say so in the form and your work gets an "AI-assisted" tag. Characters must still be your own: no AI copies of existing series or characters.</li>
<li><b>Rated All ages or Teen (13+)</b>No sexual content or nudity, no extreme gore, no hate speech, harassment or bullying, and no real people shown in a harmful way.</li>
<li><b>A complete first chapter</b>At least 4 pages plus a cover, in reading order. A one-shot is fine.</li>
<li><b>Good, readable quality</b>PNG, JPG or WebP, at least 800 pixels wide, with lettering you can read on a phone. English is preferred. Other languages are welcome if you note the language.</li>
<li><b>You are 13 or older</b>If you're under 18, a parent or guardian needs to be OK with you submitting.</li>
<li><b>You keep your rights</b>Your work stays yours. Submitting just gives Inkdex permission to show it for free with your name on it. You can ask for it to be taken down at any time, and it will be.</li>
</ol>
<h2 class="d" id="boost">🚀 Boost your series</h2>
<div class="howbuy"><b>Get seen first, free, once a day.</b><ol><li>Open your submission on GitHub (the link is in your "Published 🎉" message).</li><li>Comment <b>/boost</b>.</li><li>Your series jumps to the top of Creator Corner and the Inkdex home page with a 🚀 Boosted badge for 24 hours.</li></ol>Each creator gets <b>one boost per day</b>. Come back tomorrow to boost again.</div>
${coinsSection()}
<h2 class="d">How to submit</h2>
<ol>
<li>Make a free GitHub account if you don't have one. It takes a minute and lets you upload images.</li>
<li>Press <b>Submit your manga</b>, fill in the short form and drag in your cover and pages.</li>
<li>Within a few minutes, our bot checks your form and images and replies with a checklist. If anything needs fixing, edit your submission and it checks again.</li>
<li>A person then gives the art a final look, usually within a few days. Once it's approved, it goes live automatically with your name and link, and you get the link in a reply.</li>
<li>To add the next chapter later, submit it from the same GitHub account with the exact same title.</li>
</ol>
<p><a class="cta" href="${SUBMIT}" rel="noopener" target="_blank">Submit your manga →</a> <a class="cta" href="${rel}studio/" style="background:#111">🎨 No art app? Draw it in Inkdex Studio</a></p>
<p class="note">Want your work removed, or spotted something that breaks the rules? <a href="https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new" rel="noopener" target="_blank">Let us know</a> and we'll act on it quickly.</p>`;
  return ccPage({ title: 'Creator Corner: Read and Share Original Manga for Free | Inkdex', desc: 'Read original manga and comics by independent creators for free, or submit your own. See the requirements and how to share your work on Inkdex.', url, rel, body: body + require('./challenge.js').clientJS(rel), jsonld: [] });
}

function workPage(w) {
  const rel = '../../', url = SITE + `community/${w.slug}/`;
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}creators/">Creator Corner</a> / ${esc(w.title)}</p>
<section class="hero"><div class="cover"><img src="${w.cover}" alt="${esc(w.title)} cover" width="600" height="900" style="width:100%;height:100%;object-fit:cover;display:block"></div><div>
<h1 class="d">${esc(w.title)}<span class="tag">${esc(w.rating)}</span>${aiTag(w)}${w.boostedAt ? `<span class="btag" data-boost="${boostEnd(w)}"${boosted(w) ? '' : ' hidden'}>🚀 Boosted</span>` : ''}</h1>
<ul class="facts"><li>By ${credit(w, rel)}</li>${w.genres.map(g => `<li>${esc(g)}</li>`).join('')}<li>${esc(w.status || 'Ongoing')}</li></ul>
<p class="lede">${esc(w.blurb)}</p>
<div class="wacts"><a class="cta" href="1/" data-continue>Start reading: Episode 1 →</a><button type="button" class="wbtn" data-sub>＋ Subscribe</button><button type="button" class="wbtn" data-like="full">♡ Like</button></div></div></section>
<div class="epsh"><h2 class="d">Episodes (${w.chapters.length})</h2>${w.chapters.length > 2 ? '<button type="button" data-sort>Newest first</button>' : ''}</div>
<ul class="eps">${w.chapters.map((c, i) => `<li data-ep="${i + 1}"><a href="${i + 1}/"><img src="${i + 1}/${c.pages[0]}" alt="" loading="lazy" width="88" height="62"><span><b>Episode ${i + 1}: ${esc(c.title)}</b><small>${c.pages.length} pages</small></span><span class="rd">✓ Read</span></a></li>`).join('')}</ul>
${w.issue ? `<p class="note">Made ${esc(w.title)}? <a href="https://github.com/inkdexmanga/inkdexmanga.github.io/issues/${w.issue}" rel="noopener" target="_blank">Comment <b>/boost</b> on your submission</a> once a day to put it at the top of Creator Corner. <a href="${rel}creators/#boost">How boosts work</a></p>` : ''}
<p class="note">${esc(w.title)} is shared by its creator on Inkdex Creator Corner. All rights belong to ${esc(w.creator)}.</p>
${comments()}`;
  return ccPage({ title: `Read ${w.title} by ${w.creator} free | Inkdex Creator Corner`, desc: `${w.blurb} Read it free on Inkdex Creator Corner.`, url, rel, body, bodyAttrs: ` data-cc-slug="${esc(w.slug)}" data-cc-total="${w.chapters.length}"`, jsonld: [{ '@context': 'https://schema.org', '@type': 'ComicSeries', name: w.title, author: { '@type': 'Person', name: w.creator }, description: w.blurb, genre: w.genres, url, isAccessibleForFree: true }] });
}

function readerPage(w, i) {
  const c = w.chapters[i], n = i + 1, rel = '../../../', url = SITE + `community/${w.slug}/${n}/`;
  const nav = `<nav class="rnav" aria-label="Episode navigation">${i > 0 ? `<a href="../${n - 1}/">← Episode ${n - 1}</a>` : `<a href="../">← ${esc(w.title)}</a>`}${i < w.chapters.length - 1 ? `<a href="../${n + 1}/">Episode ${n + 1} →</a>` : `<a href="${rel}creators/">More from Creator Corner →</a>`}</nav>`;
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}creators/">Creator Corner</a> / <a href="../">${esc(w.title)}</a> / Episode ${n}</p>
<h1 class="d" style="font-size:clamp(24px,3.4vw,34px)">${esc(w.title)}: <span>${esc(c.title)}</span></h1>
<p class="note">By ${credit(w, rel)} · ${esc(w.rating)}${w.ai ? ' · ✨ AI-assisted' : ''} · Scroll down to read</p>
<div class="rprog" aria-hidden="true"></div>${nav}<div class="reader">${c.pages.map((p, k) => `<img src="${p}" alt="${esc(w.title)} chapter ${n}, page ${k + 1}" loading="${k < 2 ? 'eager' : 'lazy'}" width="800" height="1200">`).join('')}</div>${nav}
<div class="rend"><h2 class="d">${i < w.chapters.length - 1 ? `Up next: Episode ${n + 1}` : `You're all caught up!`}</h2><p class="note" style="margin:0">${i < w.chapters.length - 1 ? esc(w.chapters[i + 1].title) : `Subscribe and you'll see a NEW badge on Creator Corner when ${esc(w.title)} gets another episode.`}</p>
<div class="wacts">${i < w.chapters.length - 1 ? `<a class="cta" href="../${n + 1}/">Read Episode ${n + 1} →</a>` : ''}<button type="button" class="wbtn" data-sub>＋ Subscribe</button><button type="button" class="wbtn" data-like="full">♡ Like</button></div>
<p class="note">${w.creatorLink ? `Enjoyed it? Follow ${credit(w)} to support them.` : `Enjoyed it? Share it with a friend.`}</p></div>
<nav class="rbar" aria-label="Episode controls">${i > 0 ? `<a href="../${n - 1}/" aria-label="Previous episode">‹ Prev</a>` : `<a href="../" aria-label="All episodes">☰</a>`}<span>Ep. ${n} / ${w.chapters.length}</span><button type="button" data-like aria-label="Like">♡</button>${i < w.chapters.length - 1 ? `<a href="../${n + 1}/" aria-label="Next episode">Next ›</a>` : `<a href="../" aria-label="All episodes">☰ All</a>`}</nav>
${comments()}`;
  return ccPage({ title: `${w.title} Episode ${n}: ${c.title} | Read free on Inkdex`, desc: `Read ${w.title} episode ${n} by ${w.creator} free on Inkdex Creator Corner.`, url, rel, body, bodyAttrs: ` data-cc-slug="${esc(w.slug)}" data-cc-total="${w.chapters.length}" data-cc-ep="${n}"`, jsonld: [] });
}

write(path.join(root, 'creators', 'index.html'), creatorsPage());
// Creator profile pages: /creators/<github-login>/
function profilePage(login, ws) {
  const rel = '../../', url = SITE + `creators/${login}/`, w0 = ws[ws.length - 1];
  const about = [...ws].reverse().find(w => w.about)?.about || '';
  const eps = ws.reduce((a, w) => a + w.chapters.length, 0);
  const link = ws.find(w => w.creatorLink)?.creatorLink;
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}creators/">Creator Corner</a> / ${esc(w0.creator)}</p>
<div class="prof"><img src="https://github.com/${encodeURIComponent(login)}.png?size=192" alt="" width="96" height="96" loading="lazy"><div><h1 class="d">${esc(w0.creator)}</h1><p class="note" style="margin:4px 0">${ws.length} series · ${eps} episode${eps === 1 ? '' : 's'} on Inkdex</p>${link ? `<p style="margin:6px 0 0"><a class="wbtn" href="${esc(link)}" rel="noopener ugc" target="_blank">Follow ${esc(w0.creator)} ↗</a></p>` : ''}</div></div>
${about ? `<p class="lede">${esc(about)}</p>` : ''}
<h2 class="d">Series</h2><ul class="wk" data-feed>${feed(ws).map(w => workCard(w, rel)).join('')}</ul>
<p class="note">Want your own page like this? <a href="${rel}studio/">Make a comic</a> and post it on <a href="${rel}creators/">Creator Corner</a>.</p>`;
  return ccPage({ title: `${w0.creator}: Comics on Inkdex Creator Corner`, desc: `Read ${list(ws.map(w => w.title))} by ${w0.creator}, free on Inkdex Creator Corner.${about ? ' ' + about : ''}`.slice(0, 300), url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name: w0.creator, url } }] });
}
const byCreator = {};
WORKS.filter(w => w.submitter).forEach(w => (byCreator[profSlug(w)] = byCreator[profSlug(w)] || []).push(w));
Object.entries(byCreator).forEach(([login, ws]) => write(path.join(root, 'creators', login, 'index.html'), profilePage(login, ws)));
WORKS.forEach(w => {
  // Page images live in community/<slug>/<n>/ next to the generated reader pages.
  write(path.join(root, 'community', w.slug, 'index.html'), workPage(w));
  w.chapters.forEach((c, i) => write(path.join(root, 'community', w.slug, String(i + 1), 'index.html'), readerPage(w, i)));
});

// ===== Anime-to-manga guides =====
const byTitle = t => OFF.find(m => m.title === t);
const guideList = GUIDE.guides.map(g => ({ ...g, m: byTitle(g.title) })).filter(g => g.m);
function guidePage(g) {
  const m = g.m, rel = '../../', url = SITE + `anime-to-manga/${m.slug}/`;
  const startLine = g.full ? `The anime adapts the entire manga, so there's nothing new to catch up on. Read from chapter 1 for the original version.` : `The ${m.title} anime ends at ${g.ends}. Start reading the manga at chapter ${g.start}${g.volume ? `, in volume ${g.volume}` : ''}.`;
  const faqs = [
    [`Where does the ${m.title} anime end in the manga?`, g.full ? `The anime (${g.anime}) adapts the whole manga, ending at ${g.ends}.` : `The latest anime, ${g.anime}, ends at ${g.ends}.`],
    [`What chapter should I start the ${m.title} manga after the anime?`, g.full ? `Start from chapter 1. The anime covers the whole story, but the manga has details the anime cut.` : `Start at chapter ${g.start}${g.volume ? ` (volume ${g.volume})` : ''}.`],
    [`Is the ${m.title} manga finished?`, g.complete ? `Yes, the manga is complete${g.lastChapter ? ` at chapter ${g.lastChapter}` : ''}.` : `No, the manga is still ongoing, so there's even more story ahead of the anime.`],
    [`Where can I read ${m.title} legally?`, `See the official options below: ${list(platforms(m).filter(p => p.cls === 'red' && !/^Find/.test(p.n)).map(p => p.n)) || 'official stores'}, or buy the volumes on Amazon.`]
  ];
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}anime-to-manga/">Anime to manga</a> / ${esc(m.title)}</p>
<div class="hero"><div class="cover">${art(m)}</div><div>
<h1 class="d">Where does the <span>${esc(m.title)}</span> anime end?</h1>
<div class="box" style="margin:0 0 16px"><p style="margin:0;font-size:20px">${g.full ? `📖 <b>Read from chapter 1</b>: the anime covers the whole manga.` : `📖 <b>Start at chapter ${g.start}</b>${g.volume ? ` · volume ${g.volume}` : ''}`}</p><p class="disc" style="margin-top:6px">Based on: ${esc(g.anime)}. Last checked ${esc(GUIDE.checked)}.</p></div>
<p class="lede">${esc(startLine)}</p>
<p>${esc(g.note)}</p>
<p><a class="btn" style="display:inline-flex;min-height:0" href="${amazon(m.title + ' manga' + (g.volume ? ' volume ' + g.volume : ' volume 1'))}" target="_blank" rel="sponsored noopener"><span>Get ${g.volume ? 'volume ' + g.volume : 'volume 1'} on Amazon</span><span aria-hidden="true">↗</span></a></p>
</div></div>
<div class="box"><h2 class="d" style="margin-top:0">Official ways to read ${esc(m.title)}</h2><ul class="plats">${platforms(m).map(p => `<li><a class="btn ${p.cls}" href="${esc(p.u)}" target="_blank" rel="${p.rel}"><span>${esc(p.n)}<small>${esc(p.s)}</small></span><span aria-hidden="true">↗</span></a></li>`).join('')}</ul><p class="disc">Some store links are affiliate links.</p></div>
<h2 class="d">Common questions</h2>
${faqs.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
<h2 class="d">More anime-to-manga guides</h2>
<ul class="links">${guideList.filter(x => x !== g).map(x => `<li><a href="${rel}anime-to-manga/${x.m.slug}/">Where the ${esc(x.m.title)} anime ends</a></li>`).join('')}</ul>
<p><a href="${rel}manga/${m.slug}/">← Everything about ${esc(m.title)}</a></p>`;
  return page({ title: `Where Does the ${m.title} Anime End? ${g.full ? 'Anime vs Manga' : 'Start the Manga at Chapter ' + g.start} | Inkdex`, desc: `${startLine} ${g.note}`.slice(0, 300), url, rel, body, og: m.slug, jsonld: [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}
function guideIndex() {
  const rel = '../', url = SITE + 'anime-to-manga/';
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / Anime to manga</p>
<h1 class="d">Finished the anime? <span>Start the manga here</span></h1>
<p class="lede">Exactly which chapter to pick up after each anime ends, so you never reread or skip anything. Updated as new seasons air.</p>
${guideList.map(g => `<div class="rank"><a class="cv" href="${rel}anime-to-manga/${g.m.slug}/" aria-label="${esc(g.m.title)}">${art(g.m)}</a><div><h2 class="d"><a href="${rel}anime-to-manga/${g.m.slug}/" style="text-decoration:none">${esc(g.m.title)}</a></h2><p><b>${g.full ? 'Anime covers the whole manga: read from chapter 1' : `Start at chapter ${g.start}${g.volume ? ` (volume ${g.volume})` : ''}`}</b></p><p><small>${esc(g.anime)}</small></p><a class="more" href="${rel}anime-to-manga/${g.m.slug}/">Full guide →</a></div></div>`).join('')}
<p class="disc">Last checked ${esc(GUIDE.checked)}.</p>`;
  return page({ title: 'Where Does the Anime End? Manga Chapter Guide for Every Anime | Inkdex', desc: 'Which manga chapter to start after the anime: Chainsaw Man, Demon Slayer, Jujutsu Kaisen, Solo Leveling, Spy x Family, Dandadan and more.', url, rel, body, jsonld: [] });
}

// ===== "Manga like X" =====
function likeList(m) {
  return OFF.filter(x => x !== m).map(x => {
    const shared = x.genres.filter(g => m.genres.includes(g));
    return { x, shared, score: shared.length * 10 + (x.genres[0] === m.genres[0] ? 4 : 0) + Math.log10(readersOf(x) + 10) };
  }).filter(o => o.shared.length).sort((a, b) => b.score - a.score).slice(0, 8);
}
function likePage(m) {
  const rel = '../../', url = SITE + `manga-like/${m.slug}/`, items = likeList(m);
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}manga/${m.slug}/">${esc(m.title)}</a> / Manga like it</p>
<h1 class="d">${items.length} manga like <span>${esc(m.title)}</span></h1>
<p class="lede">Loved ${esc(m.title)}? These series share its ${esc(list(m.genres.slice(0, 3).map(x => x.toLowerCase())))} feel. Each one links to official, legal places to read it.</p>
${items.map(({ x, shared }, i) => `<div class="rank"><a class="cv" href="${rel}manga/${x.slug}/" aria-label="${esc(x.title)}">${art(x)}</a><div><h2 class="d">${i + 1}. <a href="${rel}manga/${x.slug}/" style="text-decoration:none">${esc(x.title)}</a></h2><p><small>${esc([x.author, x.year, x.status, readersOf(x) ? readersOf(x).toLocaleString('en-US') + ' readers' : ''].filter(Boolean).join(' · '))}</small></p><p>${esc(x.blurb)}</p><p><small><b>Why it's similar:</b> it's also ${esc(list(shared.map(g => g.toLowerCase())))}.</small></p><a class="more" href="${rel}manga/${x.slug}/">Where to read ${esc(x.title)} →</a></div></div>`).join('')}
<div class="ad">Ad space</div>
<h2 class="d">More "manga like" lists</h2>
<ul class="links">${LIKE.filter(x => x !== m).map(x => `<li><a href="${rel}manga-like/${x.slug}/">Manga like ${esc(x.title)}</a></li>`).join('')}</ul>`;
  return page({ title: `${items.length} Manga Like ${m.title} to Read Next | Inkdex`, desc: `Looking for manga like ${m.title}? Try ${list(items.slice(0, 4).map(o => o.x.title))} and more, with legal places to read each.`, url, rel, body, og: m.slug, jsonld: [
    { '@context': 'https://schema.org', '@type': 'ItemList', name: `Manga like ${m.title}`, itemListElement: items.map(({ x }, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + 'manga/' + x.slug + '/', name: x.title })) }] });
}

// ===== Gift guide =====
const GIFTS = [
  { h: 'Complete box sets: the whole story in one gift', items: [
    ['Death Note', 'Death Note Complete Box Set', 'All 12 volumes plus the bonus story. A perfect, self-contained thriller.'],
    ['Demon Slayer', 'Demon Slayer Complete Box Set', 'The entire series, start to finish, for anyone who loved the anime.'],
    ['Fullmetal Alchemist', 'Fullmetal Alchemist Complete Box Set', 'One of the best-plotted manga ever, complete in one box.'],
    ['Tokyo Ghoul', 'Tokyo Ghoul Complete Box Set', 'The full original series, ideal for horror and action fans.'],
    ['Akira', 'Akira 35th Anniversary Box Set', 'A hardcover collector set of the sci-fi classic. A showpiece gift.'],
    ['Chainsaw Man', 'Chainsaw Man Box Set', 'The complete first part of the series in one set.']] },
  { h: 'Starter box sets for long adventures', items: [
    ['One Piece', 'One Piece Box Set 1 East Blue and Baroque Works', 'The first 23 volumes. The best way to start the biggest manga in the world.'],
    ['Naruto', 'Naruto Box Set 1', 'The first 27 volumes of the ninja classic.'],
    ['My Hero Academia', 'My Hero Academia Box Set 1', 'The first stretch of the superhero-school hit.'],
    ['Dragon Ball', 'Dragon Ball Complete Box Set', 'Goku\'s original adventures, all 16 volumes.']] },
  { h: 'Deluxe editions for the collector', items: [
    ['Berserk', 'Berserk Deluxe Edition Volume 1', 'Big hardcovers that do Miura\'s art justice.'],
    ['Vagabond', 'Vagabond VIZBIG Edition Volume 1', 'Three volumes per book of breathtaking brushwork.'],
    ['Uzumaki', 'Uzumaki 3-in-1 Deluxe Edition', 'Junji Ito\'s spiral horror masterpiece in one hardcover.'],
    ['Monster', 'Monster The Perfect Edition Volume 1', 'Urasawa\'s thriller in larger, premium volumes.'],
    ['20th Century Boys', '20th Century Boys The Perfect Edition Volume 1', 'Another Urasawa classic in collector format.'],
    ['Fruits Basket', 'Fruits Basket Collector\'s Edition Volume 1', 'The beloved shojo series in a beautiful new edition.'],
    ['Vinland Saga', 'Vinland Saga Deluxe Volume 1', 'The complete Viking epic in hardcover omnibus form.']] },
  { h: 'Stocking stuffers: volume 1s under $15', items: [
    ['Frieren: Beyond Journey\'s End', 'Frieren Beyond Journey\'s End volume 1', 'Quiet, gorgeous fantasy. Great for anime fans.'],
    ['Dandadan', 'Dandadan volume 1', 'Chaotic, funny, totally unique.'],
    ['Spy x Family', 'Spy x Family volume 1', 'A crowd-pleaser for any age.'],
    ['Kagurabachi', 'Kagurabachi volume 1', 'The sword-revenge hit everyone is talking about.'],
    ['Gachiakuta', 'Gachiakuta volume 1', 'Graffiti-style action with a huge anime following.'],
    ['Dungeon Meshi', 'Delicious in Dungeon volume 1', 'Cooking monsters in a dungeon. Charming and clever.'],
    ['Blue Box', 'Blue Box volume 1', 'A sweet sports romance with its anime airing now.'],
    ['Yotsuba&!', 'Yotsuba&! volume 1', 'Pure joy, perfect for kids and adults alike.']] }
];
function giftsPage() {
  const rel = '../', url = SITE + 'gifts/';
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / Gift guide</p>
<h1 class="d">The best manga gifts <span>of 2026</span></h1>
<p><a class="btn red" style="display:inline-flex;min-height:0;padding:10px 16px" href="${rel}gift-finder/">🎁 Not sure? Try the 30-second gift finder →</a></p>
<p class="lede">Box sets, collector's editions and stocking stuffers for every kind of manga fan, from the anime watcher who's never opened a manga to the shelf-proud collector.</p>
${GIFTS.map(sec => `<h2 class="d">${esc(sec.h)}</h2><ul class="plats" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${sec.items.map(([t, q, why]) => { const m = byTitle(t); return `<li><div class="box" style="display:grid;grid-template-columns:76px minmax(0,1fr);gap:14px;align-items:start;padding:14px;height:100%">${m ? `<a href="${rel}manga/${m.slug}/" style="display:block;aspect-ratio:2/3;border:2px solid var(--edge);overflow:hidden">${art(m).replace('<svg', '<svg style="width:100%;height:100%;display:block"')}</a>` : '<span></span>'}<div><b>${esc(q)}</b><p style="margin:4px 0 10px;font-size:15px">${esc(why)}</p><a class="btn red" style="min-height:0;padding:8px 14px" href="${amazon(q)}" target="_blank" rel="sponsored noopener"><span>See it on Amazon</span><span aria-hidden="true">↗</span></a></div></div></li>`; }).join('')}</ul>`).join('\n')}
<div class="box" style="margin-top:34px"><h2 class="d" style="margin-top:0">Not sure what they've read?</h2><p>Try <a href="${rel}">the Inkdex taste quiz</a> together, or give them a free <a href="https://www.amazon.com/kindle-dbs/hz/signup?tag=${enc(CONFIG.amazonTag)}" target="_blank" rel="sponsored noopener">Kindle Unlimited trial</a> to read lots of manga digitally.</p></div>
<p class="disc">Prices and availability change. As an Amazon Associate, Inkdex earns from qualifying purchases at no extra cost to you.</p>`;
  return page({ title: 'Best Manga Gifts 2026: Box Sets, Deluxe Editions & Stocking Stuffers | Inkdex', desc: 'The best manga gifts for 2026: complete box sets, collector editions and volume 1 stocking stuffers, for anime fans and collectors.', url, rel, body, jsonld: [] });
}

// ===== New this season =====
function newPage() {
  const rel = '../', url = SITE + 'new/';
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / New this season</p>
<h1 class="d">New this season: <span>${esc(NEWS.season)}</span></h1>
<p class="lede">Anime premieres, returning seasons and manga news, with where to read each story legally. Updated every week.</p>
${NEWS.items.map(it => { const m = byTitle(it.title); return `<div class="rank">${m ? `<a class="cv" href="${rel}manga/${m.slug}/">${art(m)}</a>` : '<span></span>'}<div><h2 class="d">${m ? `<a href="${rel}manga/${m.slug}/" style="text-decoration:none">${esc(it.title)}</a>` : esc(it.title)}</h2><p><b>${esc(it.what)}</b></p><p>${esc(it.note)}</p>${m ? `<a class="more" href="${rel}manga/${m.slug}/">Where to read ${esc(it.title)} →</a>` : ''}${m && guideOf(m) ? ` · <a class="more" href="${rel}anime-to-manga/${m.slug}/">Where the anime ends →</a>` : ''}</div></div>`; }).join('')}
<p class="disc">Last updated ${esc(NEWS.updated)}.</p>`;
  return page({ title: `New Anime & Manga This Season (${NEWS.season}): Where to Read | Inkdex`, desc: `What's new in anime and manga for ${NEWS.season}: ${list(NEWS.items.slice(0, 4).map(i => i.title))}, and where to read each one legally.`, url, rel, body, jsonld: [] });
}

// ===== Policies =====
const policy = (slugp, title, desc, html) => page({ title: `${title} | Inkdex`, desc, url: SITE + slugp + '/', rel: '../', jsonld: [], body: `<p class="crumb"><a href="../">Inkdex</a> / ${esc(title)}</p><h1 class="d">${esc(title)}</h1><p class="disc">Last updated ${new Date().toISOString().slice(0, 10)}</p>${html}` });
const CONTACT = 'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new';
const privacyHTML = `<p>Inkdex is a free manga discovery guide. This page explains what information is involved when you use it.</p>
<h2 class="d">What we store</h2><p>Your saved list, quiz answers, reading progress and color theme are stored <b>only in your own browser</b> (local storage). They never leave your device, and you can clear them at any time by clearing your browser's site data.</p>
<h2 class="d">Visitor statistics</h2><p>We may use a privacy-friendly analytics service (GoatCounter) that counts page views without cookies and without tracking you across sites. It doesn't collect personal information.</p>
<h2 class="d">Links to other sites</h2><p>Inkdex links to official reading apps, publishers and stores. Some links are <b>affiliate links</b>: if you buy something through them, we may earn a commission at no extra cost to you. As an Amazon Associate we earn from qualifying purchases. When you visit those sites, their own privacy policies apply, and they may use cookies to credit the referral.</p>
<h2 class="d">Inkdex Studio and AI</h2><p>Comics you make in Inkdex Studio are saved only in your own browser until you export them. If you use the AI features, the story, character descriptions and picture descriptions you type are sent to Pollinations.ai, a free third-party AI service, to write the script and draw the pictures. Don't type real names or personal information into them.</p>
<h2 class="d">Creator Corner and coins</h2><p>Submissions are made through GitHub, and what you post there (your GitHub username, the form and your images) is public on GitHub and covered by GitHub's privacy policy. If you buy coins, payment is handled by Cash App (or Stripe, if offered). We never see or store your card details. We only receive the payment amount, your Cash App display name and the note you write (such as your GitHub username).</p>
<h2 class="d">Children</h2><p>Inkdex is meant for readers of all ages, but Creator Corner submissions require users to be at least 13, and coin purchases require an adult or a parent's permission.</p>
<h2 class="d">Contact</h2><p>Questions? <a href="${CONTACT}" rel="noopener" target="_blank">Open a message on GitHub</a>.</p>`;
const termsHTML = `<p>By using Inkdex you agree to these terms.</p>
<h2 class="d">What Inkdex is</h2><p>Inkdex is a guide that helps you find manga and links to official, legal places to read and buy it. We don't host chapters of published series. Series titles, characters and trademarks belong to their creators and publishers. Cover illustrations on Inkdex are original artwork and are not official covers.</p>
<h2 class="d">Accuracy</h2><p>We work hard to keep information like reader counts, chapter guides and release news accurate, but it can change or contain mistakes. Prices and availability are set by the stores we link to.</p>
<h2 class="d">Creator Corner</h2><ul><li>You may only submit work that you created and own, following the <a href="../creators/#rules">Creator Corner requirements</a>.</li><li>You keep all rights to your work. By submitting, you give Inkdex a free, non-exclusive permission to display it on the site with your name. You can ask us to remove it at any time.</li><li>We may decline or remove any submission at our discretion, including anything that breaks the rules or the law.</li><li>Accounts that repeatedly post work they don't own will be blocked.</li></ul>
<h2 class="d">Coins</h2><ul><li>Coins are a way to pay for publishing on Creator Corner. Your first publish is free.</li><li>Coins have no cash value, can't be exchanged, transferred or refunded except where the law requires, and can only be used on Inkdex.</li><li>Coins are only spent when a work is actually published. Submissions that aren't approved don't cost coins.</li><li>You must be 18 or older, or have a parent or guardian's permission, to buy coins.</li><li>If we ever close Creator Corner, we'll give notice and, where reasonable, refund unused coins bought in the previous 90 days.</li></ul>
<h2 class="d">No warranty</h2><p>Inkdex is provided "as is", without warranties of any kind. To the extent the law allows, we aren't liable for any damages from using the site or the sites it links to.</p>
<h2 class="d">Changes</h2><p>We may update these terms. The date at the top shows the latest version.</p>
<h2 class="d">Contact</h2><p><a href="${CONTACT}" rel="noopener" target="_blank">Open a message on GitHub</a>.</p>`;
const takedownHTML = `<p>Inkdex respects creators' rights. We don't host chapters of published manga. Creator Corner only accepts original work from the people who made it. If you believe something on Inkdex infringes your copyright, tell us and we'll act quickly.</p>
<h2 class="d">How to report</h2><p><a href="${CONTACT}?title=${enc('[Takedown] ')}" rel="noopener" target="_blank">Open a takedown request on GitHub</a> and include:</p><ol><li>The link to the page on Inkdex.</li><li>What work you own, and a link to where it's published.</li><li>A statement that you believe in good faith the use isn't authorized, and that the information in your notice is accurate.</li><li>How to contact you, and your name or the name of the rights holder you represent.</li></ol>
<p>If you'd rather not post publicly, say so in a short request without details and we'll arrange another way to contact you.</p>
<h2 class="d">What happens next</h2><p>We aim to remove reported content within 48 hours while we review it. If the uploader believes the removal was a mistake, they can reply with a counter-notice and we'll review it. Creators who repeatedly upload work they don't own are permanently banned from Creator Corner.</p>
<h2 class="d">Removing your own work</h2><p>Creators can ask for their own Creator Corner work to be removed at any time, for any reason, using the same link.</p>`;

LIKE.forEach(m => write(path.join(root, 'manga-like', m.slug, 'index.html'), likePage(m)));
guideList.forEach(g => write(path.join(root, 'anime-to-manga', g.m.slug, 'index.html'), guidePage(g)));
write(path.join(root, 'anime-to-manga', 'index.html'), guideIndex());
write(path.join(root, 'gifts', 'index.html'), giftsPage());
write(path.join(root, 'new', 'index.html'), newPage());
write(path.join(root, 'privacy', 'index.html'), policy('privacy', 'Privacy Policy', 'How Inkdex handles your information: saved lists stay in your browser, affiliate links, analytics and Creator Corner.', privacyHTML));
write(path.join(root, 'terms', 'index.html'), policy('terms', 'Terms of Use', 'The terms for using Inkdex, Creator Corner and coins.', termsHTML));
write(path.join(root, 'takedown', 'index.html'), policy('takedown', 'Copyright & Takedowns', 'How to report copyright infringement on Inkdex and how we handle takedown requests.', takedownHTML));

// Standalone cover files (used by the tier list maker and image exports).
OFF.forEach(m => write(path.join(root, 'covers', m.slug + '.svg'), art(m).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')));
write(path.join(root, 'studio', 'index.html'), require('./studio.js')({ page, SITE, SUBMIT }));
write(path.join(root, 'my-data', 'index.html'), require('./my-data.js')({ page, SITE, FIREBASE: CONFIG.firebase }));
write(path.join(root, 'hero-quiz', 'index.html'), require('./hero-quiz.js')({ OFF, page, esc, SITE }));
const I18N_URLS = require('./i18n.js')({ OFF, page, esc, SITE, PUBNAME, platforms, similar, art, write, path, root, readersOf });
write(path.join(root, 'gift-finder', 'index.html'), require('./gift-finder.js')({ OFF, page, esc, SITE, CONFIG, readersOf, NO_ANIME }));
write(path.join(root, 'releases', 'index.html'), require('./releases.js')({ OFF, page, esc, SITE, CONFIG, root, readersOf }));
write(path.join(root, 'wrapped', 'index.html'), require('./wrapped.js')({ OFF, page, esc, SITE }));
write(path.join(root, 'taste-quiz', 'index.html'), require('./taste-quiz.js')({ OFF, page, esc, SITE, readersOf }));
write(path.join(root, 'leaderboard', 'index.html'), require('./leaderboard.js')({ page, esc, SITE, root }));
write(path.join(root, 'news', 'index.html'), require('./news.js')({ OFF, page, esc, SITE, root, write }));
write(path.join(root, 'roulette', 'index.html'), require('./roulette.js')({ OFF, page, esc, SITE, GENRES, NO_ANIME }));
write(path.join(root, 'advent', 'index.html'), require('./advent.js')({ OFF, page, esc, SITE }));
write(path.join(root, 'bingo', 'index.html'), require('./bingo.js')({ page, esc, SITE }));
write(path.join(root, 'play', 'index.html'), require('./play.js')({ page, SITE }));
write(path.join(root, 'vote', 'index.html'), require('./vote-page.js')({ OFF, page, esc, SITE, root }));
write(path.join(root, 'emoji', 'index.html'), require('./emoji.js')({ OFF, page, esc, SITE }));
write(path.join(root, 'higher-lower', 'index.html'), require('./higher-lower.js')({ OFF, page, esc, SITE }));
write(path.join(root, 'me', 'index.html'), require('./me.js')({ OFF, page, esc, SITE }));
write(path.join(root, 'daily', 'index.html'), require('./daily.js')({ OFF, page, esc, SITE, art, PUBNAME, root, write, NO_ANIME, TRAILERS }));
write(path.join(root, 'tier-list', 'index.html'), require('./tier-list.js')({ OFF, page, esc, SITE, GENRES }));

const today = new Date().toISOString().slice(0, 10);
const urls = [SITE, SITE + 'manga/', SITE + 'tier-list/', SITE + 'studio/', SITE + 'my-data/', SITE + 'daily/', SITE + 'me/', SITE + 'hero-quiz/', SITE + 'higher-lower/', SITE + 'emoji/', SITE + 'vote/', SITE + 'gift-finder/', SITE + 'releases/', SITE + 'wrapped/', SITE + 'taste-quiz/', SITE + 'leaderboard/', SITE + 'news/', SITE + 'roulette/', SITE + 'advent/', SITE + 'bingo/', SITE + 'play/', ...RO.urls, ...VS.urls, ...I18N_URLS, ...LISTS.map(L => SITE + L.slug + '/'), SITE + 'how-long-to-read/', ...Object.keys(byCreator).map(l => SITE + 'creators/' + l + '/'), ...GENRES.map(g => SITE + 'genre/' + slug(g) + '/'), ...OFF.map(m => SITE + 'manga/' + m.slug + '/'), SITE + 'creators/', SITE + 'anime-to-manga/', ...GUIDE.guides.map(g => OFF.find(m => m.title === g.title)).filter(Boolean).map(m => SITE + 'anime-to-manga/' + m.slug + '/'), ...LIKE.map(m => SITE + 'manga-like/' + m.slug + '/'), SITE + 'gifts/', SITE + 'new/', SITE + 'privacy/', SITE + 'terms/', SITE + 'takedown/', ...WORKS.flatMap(w => [SITE + 'community/' + w.slug + '/', ...w.chapters.map((c, i) => SITE + 'community/' + w.slug + '/' + (i + 1) + '/')])];
write(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// Crawlable links on the home page, so search engines find every page.
const guideChips = `<section class="seo" aria-label="Guides"><div class="sh"><div><h2 class="d">Guides</h2><p>Handy reading guides, updated every week</p></div></div><p class="azg"><a href="studio/">🎨 Make your own comic</a><a href="tier-list/">🏆 Make your manga tier list</a><a href="daily/">🎯 Daily: Guess the manga</a><a href="hero-quiz/">🦸 Which manga hero are you?</a><a href="taste-quiz/">🧭 This or That: your manga taste</a><a href="higher-lower/">⬆️ Higher or Lower game</a><a href="leaderboard/">🏆 Weekly leaderboard</a><a href="emoji/">😀 Guess the manga in emoji</a><a href="vote/">🗳️ Vote: Manga of the Month</a><a href="play/">🎮 Every game and tool</a><a href="roulette/">🎰 Manga roulette: spin for a random pick</a><a href="advent/">🎄 Manga advent calendar</a><a href="bingo/">🟩 Monthly manga bingo</a><a href="reading-order/">📚 Manga reading orders: One Piece, JoJo, Naruto and more</a><a href="vs/">⚔️ Manga vs manga: Naruto vs Bleach and more</a><a href="gift-finder/">🎁 Manga gift finder: perfect gift in 30 seconds</a><a href="releases/">📅 Manga release calendar and box sets</a><a href="news/">📰 Manga news</a><a href="wrapped/">🎉 Your 2026 Manga Wrapped</a><a href="me/">⭐ My Inkdex: shelf and badges</a><a href="short-manga/">⏱️ Short manga you can finish in a weekend</a><a href="how-long-to-read/">⌛ How long does it take to read each manga?</a><a href="completed-manga/">✅ Best completed manga</a><a href="ongoing-manga/">🔥 Best ongoing manga</a><a href="my-data/">💾 Save my data</a><a href="anime-to-manga/">📖 Where does the anime end? Start the manga here</a><a href="gifts/">🎁 Best manga gifts of 2026</a><a href="new/">🆕 New this season</a><a href="creators/">✏️ Creator Corner</a>${LIKE.slice(0, 8).map(m => `<a href="manga-like/${m.slug}/">Manga like ${esc(m.title)}</a>`).join('')}</p></section>`;
const links = `<!--seo-links-->${guideChips}<section class="seo" aria-label="All series"><div class="sh"><div><h2 class="d">Every series, A to Z</h2><p>Each with its own page of official places to read</p></div></div><ul class="azl">${[...OFF].sort((a, b) => a.title.localeCompare(b.title)).map(m => `<li><a href="manga/${m.slug}/">${esc(m.title)}</a></li>`).join('')}</ul><p class="azg">${GENRES.map(g => `<a href="genre/${slug(g)}/">Best ${esc(g.toLowerCase())} manga</a>`).join('')}</p></section><!--/seo-links-->`;
let home = html.replace(/\s*<!--seo-links-->[\s\S]*?<!--\/seo-links-->/, '');
home = home.replace(/\/\*readers\*\/[\s\S]*?\/\*\/readers\*\//, '/*readers*/' + JSON.stringify(Object.fromEntries(Object.entries(READERS).map(([k, v]) => [k, v.mal ? { readers: v.readers, mal: v.mal } : { readers: v.readers, kitsu: v.kitsu }]))).replace(/</g, '\\u003c') + '/*/readers*/');
home = home.replace(/\s*<!--cc-->[\s\S]*?<!--\/cc-->/, '');
home = home.replace(/<!--explore-->[\s\S]*?<!--\/explore-->\s*/, '').replace('<div class="quizcta" id="quizCta">', require('./play.js').homeBlock() + '\n <div class="quizcta" id="quizCta">');
const ccBlock = `<!--cc--><section class="ccb" aria-label="Creator Corner"><div><h2 class="d">Creator Corner</h2><p>Original manga by independent creators, free to read right here. Made your own? Post it for readers to find.</p><div class="btns"><a href="creators/">Read now</a><a href="creators/#rules">Post your manga</a></div></div><ul class="ccw">${FEED.slice(0, 2).map(w => `<li style="position:relative">${boosted(w) ? `<span data-boost="${boostEnd(w)}" style="position:absolute;top:-8px;left:-6px;z-index:2;background:#ff7a00;color:#fff;font-weight:900;font-size:12px;padding:3px 8px;border-radius:999px;border:2px solid #111">🚀 Boosted</span>` : ''}<a href="community/${w.slug}/"><img src="community/${w.slug}/${w.cover}" alt="${esc(w.title)} cover" loading="lazy" width="600" height="900"></a></li>`).join('')}<li class="add"><a href="creators/#rules"><span>+ Your manga here</span></a></li></ul><script>document.querySelectorAll('.ccw [data-boost]').forEach(b=>{if(+b.dataset.boost<=Date.now())b.remove()})</script></section><!--/cc-->`;
home = home.replace('<div class="ad" data-ad="footer">', ccBlock + '\n ' + links + '\n <div class="ad" data-ad="footer">');
fs.writeFileSync(path.join(root, 'index.html'), home);
console.log(`Built ${OFF.length} series pages, ${GENRES.length} genre pages, an A-Z index and a sitemap of ${urls.length} URLs.`);
