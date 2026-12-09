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
  cut('/* ===== Built-in sample catalog', "].map((m,i)=>({...m,id:'o'+(i+1),cover:null}));"),
  cut('/* ===== Original cover illustrations', 'OFF.forEach((m,i)=>m.motif=MOTIF_LIST[i]);'),
  'return {CONFIG,PLAT,PUBNAME,OFF,art,esc,enc};'
].join('\n');
const { CONFIG, PLAT, PUBNAME, OFF, art, esc, enc } = new Function(code)();

const READERS = fs.existsSync(path.join(root, 'data', 'readers.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'data', 'readers.json'), 'utf8')) : {};
const readersOf = m => (READERS[m.title] || {}).readers || 0;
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
  out.push({ n: 'BOOK☆WALKER', s: 'Digital volumes', u: `https://global.bookwalker.jp/search/?word=${enc(m.title)}${CONFIG.bookwalkerRef ? '&' + CONFIG.bookwalkerRef : ''}`, cls: '', rel: 'sponsored noopener' });
  return out;
}

const CSS = `:root{color-scheme:light dark;--bg:light-dark(#fff,#0c0c0e);--bg2:light-dark(#f4f3f0,#141417);--ink:light-dark(#111,#f2f0ec);--soft:light-dark(#5d5d62,#a6a4a0);--edge:light-dark(#111,#f2f0ec);--card:light-dark(#fff,#18181c);--red:#e8381b}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 "Zen Kaku Gothic New",system-ui,sans-serif;overflow-x:clip}
a{color:inherit}.d{font-family:"Dela Gothic One","Arial Black",sans-serif;font-weight:400}
.wrap{max-width:1100px;margin:0 auto;padding:0 max(16px,4vw)}
nav{border-bottom:3px solid var(--edge)}nav .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;height:62px}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none;font-size:24px}.logo svg{width:34px;height:34px;transform:rotate(-6deg)}
.navlink{white-space:nowrap;font-weight:700;text-decoration:none;border:2.5px solid var(--edge);border-radius:999px;padding:6px 16px}
.crumb{font-size:14px;color:var(--soft);margin:22px 0 10px}.crumb a{color:var(--soft)}
.hero{display:grid;grid-template-columns:minmax(0,280px) minmax(0,1fr);gap:clamp(20px,4vw,48px);align-items:start;margin-bottom:30px}
.cover{aspect-ratio:2/3;border:4px solid var(--edge);box-shadow:10px 10px 0 var(--edge);overflow:hidden}.cover svg{width:100%;height:100%;display:block}
h1{font-size:clamp(30px,4.6vw,48px);line-height:1.06;margin:0 0 14px;text-wrap:balance}h1 span{color:var(--red)}
h2{font-size:clamp(22px,2.6vw,28px);line-height:1.1;margin:38px 0 12px}
.facts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px;padding:0;list-style:none}.facts li{border:2px solid var(--edge);border-radius:8px;padding:3px 11px;font-size:14px;font-weight:700;background:var(--card)}
.lede{font-size:19px;margin:0 0 14px}
.plats{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin:0;padding:0;list-style:none}
.btn{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:62px;padding:10px 16px;border:3px solid var(--edge);border-radius:12px;background:var(--card);font-weight:900;text-decoration:none;transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translate(-2px,-2px);box-shadow:4px 4px 0 var(--edge)}.btn.red{background:var(--red);color:#fff}
.btn small{display:block;font-weight:500;font-size:12px;opacity:.85}
.box{border:3px solid var(--edge);border-radius:16px;background:var(--bg2);padding:20px 22px}
.disc{font-size:13px;color:var(--soft);margin:10px 0 0}
details{border-bottom:2px solid var(--edge);padding:12px 0}summary{font-weight:900;cursor:pointer;font-size:18px}details p{margin:8px 0 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 16px;margin:0;padding:0;list-style:none}
.grid a{text-decoration:none;display:block}.grid .cv{aspect-ratio:2/3;border:3px solid var(--edge);overflow:hidden;transition:transform .25s,box-shadow .25s}.grid .cv svg{width:100%;height:100%;display:block}
.grid a:hover .cv{transform:translate(-3px,-4px);box-shadow:6px 6px 0 var(--red)}.grid b{display:block;margin-top:8px;line-height:1.25}.grid small{color:var(--soft)}
.rank{display:grid;grid-template-columns:110px minmax(0,1fr);gap:20px;align-items:start;padding:20px 0;border-bottom:2px solid var(--edge)}
.rank .cv{aspect-ratio:2/3;border:3px solid var(--edge);overflow:hidden}.rank .cv svg{width:100%;height:100%;display:block}
.rank h2{margin:0 0 6px;font-size:24px}.rank p{margin:0 0 8px}.rank a.more{font-weight:900;color:var(--red)}
.ad{display:grid;place-items:center;border:2px dashed var(--soft);color:var(--soft);font-size:13px;min-height:90px;margin:34px 0;border-radius:10px}
footer{background:#0c0c0e;color:#cfcdc8;margin-top:60px;border-top:4px solid var(--red);font-size:14px}footer .wrap{padding:30px max(16px,4vw)}footer a{color:#fff}
.links{columns:3 180px;padding:0;list-style:none;font-size:14px}.links li{margin:0 0 6px}
@media(max-width:640px){.navlink{padding:5px 11px;font-size:14px}.hero{grid-template-columns:1fr}.cover{max-width:220px}.rank{grid-template-columns:80px minmax(0,1fr)}}`;

const MARK = `<svg aria-hidden="true" viewBox="0 0 40 40"><rect x="2" y="2" width="36" height="36" rx="8" fill="#e8381b" stroke="#111" stroke-width="3"/><path d="M11 29V11h6v18zM20 29V11h5q8 0 8 9t-8 9z" fill="#fff"/><path d="M24 16v8q3 0 3-4t-3-4z" fill="#e8381b"/></svg>`;

function page({ title, desc, url, rel, body, jsonld }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="Inkdex">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#e8381b">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>${CSS}</style>
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<nav><div class="wrap"><a class="logo d" href="${rel}">${MARK}Inkdex</a><span style="display:flex;gap:8px"><a class="navlink" href="${rel}creators/">Creator Corner</a><a class="navlink" href="${rel}#browse">Browse</a></span></div></nav>
<main class="wrap">
${body}
</main>
<footer><div class="wrap">
<p><b>Inkdex</b> is a manga discovery guide. We never host chapters of published series: every series links to official apps, publishers and stores, so creators get paid. Creator Corner hosts only original work shared by its own creators.</p>
<p>Some store links are affiliate links. If you buy through them we may earn a commission at no extra cost to you. As an Amazon Associate we earn from qualifying purchases.</p>
<p>Cover illustrations are original artwork made for Inkdex. Series titles belong to their creators and publishers.</p>
</div></footer>
</body>
</html>
`;
}

const card = (m, rel) => `<li><a href="${rel}manga/${m.slug}/"><div class="cv">${art(m)}</div><b>${esc(m.title)}</b><small>${esc([m.year, m.genres[0]].filter(Boolean).join(' · '))}</small></a></li>`;
const similar = m => OFF.filter(x => x !== m && x.genres.some(g => m.genres.includes(g)))
  .sort((a, b) => b.genres.filter(g => m.genres.includes(g)).length - a.genres.filter(g => m.genres.includes(g)).length).slice(0, 8);

function seriesPage(m) {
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
  if (m.vols && m.status === 'Finished') faqs.splice(2, 0, [`How many volumes does ${m.title} have?`, `${m.title} has ${m.vols} volumes in its original Japanese edition.`]);
  if (m.pub === 'shueisha') faqs.splice(1, 0, [`Can I read ${m.title} for free?`, `Shueisha's official MANGA Plus app offers free chapters for many of its series, often including the first and latest chapters. Availability depends on your region.`]);
  const title = `Where to Read ${m.title} Legally | Inkdex`;
  const desc = `${m.title} (${m.year}) by ${m.author}: where to read it legally, how many volumes there are, and what to read next. ${m.blurb}`.slice(0, 300);
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}genre/${slug(m.genres[0])}/">${esc(m.genres[0])}</a> / ${esc(m.title)}</p>
<div class="hero"><div class="cover">${art(m)}</div><div>
<h1 class="d">Where to read <span>${esc(m.title)}</span> legally</h1>
<ul class="facts">${[m.author && 'By ' + m.author, m.year && 'Since ' + m.year, m.status, m.vols ? m.vols + ' volumes' : '', pub, readersOf(m) ? readersOf(m).toLocaleString('en-US') + ' readers' : ''].filter(Boolean).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
<p class="lede">${esc(m.blurb)}</p>
<p>${esc(intro)}</p>
</div></div>
<div class="box"><h2 class="d" style="margin-top:0">Official ways to read</h2><ul class="plats">${plats.map(p => `<li><a class="btn ${p.cls}" href="${esc(p.u)}" target="_blank" rel="${p.rel}"><span>${esc(p.n)}<small>${esc(p.s)}</small></span><span aria-hidden="true">↗</span></a></li>`).join('')}</ul><p class="disc">Store links may be affiliate links. Reading through official sources supports the creator.</p></div>
<div class="ad">Ad space</div>
<h2 class="d">${esc(m.title)}: common questions</h2>
${faqs.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
<h2 class="d">If you like ${esc(m.title)}</h2>
<ul class="grid">${similar(m).map(x => card(x, rel)).join('')}</ul>
<h2 class="d">Browse by genre</h2>
<ul class="links">${m.genres.filter(x => GENRES.includes(x)).map(x => `<li><a href="${rel}genre/${slug(x)}/">Best ${esc(x.toLowerCase())} manga</a></li>`).join('')}<li><a href="${rel}manga/">All series A to Z</a></li></ul>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BookSeries', name: m.title, author: m.author.split(/,\s*/).map(n => ({ '@type': 'Person', name: n })), datePublished: String(m.year), genre: m.genres, description: m.blurb, ...(pub ? { publisher: { '@type': 'Organization', name: pub } } : {}), url },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Inkdex', SITE], [m.genres[0], SITE + 'genre/' + slug(m.genres[0]) + '/'], [m.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }
  ];
  return page({ title, desc, url, rel, body, jsonld });
}

function genrePage(gn) {
  const items = OFF.filter(m => m.genres.includes(gn)), url = SITE + 'genre/' + slug(gn) + '/', rel = '../../';
  const year = new Date().getFullYear();
  const title = `Best ${gn} Manga to Read in ${year} | Inkdex`;
  const desc = `${items.length} of the best ${gn.toLowerCase()} manga, from ${items[0].title} to ${items[items.length - 1].title}, with where to read each one legally.`;
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / ${esc(gn)}</p>
<h1 class="d">The best <span>${esc(gn.toLowerCase())}</span> manga to read in ${year}</h1>
<p class="lede">${items.length} standout ${esc(gn.toLowerCase())} series, each with a short pitch and links to read it through official apps and stores.</p>
${items.map((m, i) => `<div class="rank"><a href="${rel}manga/${m.slug}/" class="cv" aria-label="${esc(m.title)}">${art(m)}</a><div><h2 class="d">${i + 1}. <a href="${rel}manga/${m.slug}/">${esc(m.title)}</a></h2><p><small>${esc([m.author, m.year, m.status, m.vols ? m.vols + ' volumes' : ''].filter(Boolean).join(' · '))}</small></p><p>${esc(m.blurb)}</p><a class="more" href="${rel}manga/${m.slug}/">Where to read ${esc(m.title)} →</a></div></div>`).join('\n')}
<div class="ad">Ad space</div>
<h2 class="d">More genres</h2>
<ul class="links">${GENRES.filter(x => x !== gn).map(x => `<li><a href="${rel}genre/${slug(x)}/">Best ${esc(x.toLowerCase())} manga</a></li>`).join('')}</ul>`;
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
<h2 class="d">Browse by genre</h2>
<ul class="links">${GENRES.map(x => `<li><a href="${rel}genre/${slug(x)}/">Best ${esc(x.toLowerCase())} manga</a></li>`).join('')}</ul>`;
  return page({ title: 'All Manga Series A to Z: Where to Read Legally | Inkdex', desc: `Browse all ${OFF.length} manga series in the Inkdex guide and find official, legal places to read each one.`, url, rel, body, jsonld: [] });
}

const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
fs.rmSync(path.join(root, 'manga'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'genre'), { recursive: true, force: true });
OFF.forEach(m => write(path.join(root, 'manga', m.slug, 'index.html'), seriesPage(m)));
GENRES.forEach(g => write(path.join(root, 'genre', slug(g), 'index.html'), genrePage(g)));
write(path.join(root, 'manga', 'index.html'), indexPage());

// ===== Creator Corner: original works posted by their creators =====
const SUBMIT = 'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new?template=submit-manga.yml';
const WORKS = JSON.parse(fs.readFileSync(path.join(root, 'community', 'works.json'), 'utf8'));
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
.packs{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;list-style:none;padding:0;margin:0 0 12px}.packs a{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:18px 12px;border:3px solid var(--edge);border-radius:16px;background:var(--card);text-decoration:none;box-shadow:5px 5px 0 var(--edge);transition:transform .15s}
.packs a:hover{transform:translate(-2px,-2px)}.packs .cn{font-family:"Dela Gothic One","Arial Black",sans-serif;font-size:30px}.packs b{margin-top:6px;background:var(--red);color:#fff;border-radius:999px;padding:4px 16px}.packs i{position:absolute;top:-12px;right:10px;background:#ffcc00;color:#111;border:2px solid #111;border-radius:6px;font-style:normal;font-weight:900;font-size:12px;padding:1px 8px}`;
const ccPage = o => page({ ...o, body: `<style>${CC_CSS}</style>` + o.body });
const workCard = (w, rel) => `<li><a href="${rel}community/${w.slug}/"><img src="${rel}community/${w.slug}/${w.cover}" alt="${esc(w.title)} cover" loading="lazy" width="600" height="900"><b>${esc(w.title)}</b><small>by ${esc(w.creator)}</small></a></li>`;
const credit = w => w.creatorLink ? `<a href="${esc(w.creatorLink)}" rel="noopener ugc" target="_blank">${esc(w.creator)}</a>` : esc(w.creator);

const COINS = JSON.parse(fs.readFileSync(path.join(root, 'community', 'coins-config.json'), 'utf8'));
function coinsSection() {
  const packs = COINS.packs.filter(p => p.url);
  if (!packs.length) return `<h2 class="d" id="coins">Coins</h2><p>Posting on Creator Corner is <b>free</b> during our launch. Later, your first publish will stay free and extra series or chapters will use coins.</p>`;
  return `<h2 class="d" id="coins">Coins</h2>
<p>Your <b>first publish is free</b>. After that, each new series or chapter costs <b>${COINS.publishCost} coins</b>. Coins are only spent when your work actually goes live, never on a rejected submission.</p>
<ul class="packs">${packs.map((p, i) => `<li><a href="${esc(p.url)}" rel="noopener" target="_blank"><span class="cn">🪙 ${p.coins}</span><span>coins</span><b>$${(p.cents / 100).toFixed(2)}</b>${i === packs.length - 1 && packs.length > 1 ? '<i>Best value</i>' : ''}</a></li>`).join('')}</ul>
<p class="note"><b>Important:</b> at checkout, type your <b>GitHub username</b>. That's how the coins reach your account. Your balance is shown on your submission. You need to be 18 or older, or have a parent's permission, to buy coins. Coins have no cash value, can't be refunded or transferred, and are only used to publish on Inkdex. Payments are handled securely by Stripe.</p>`;
}

function creatorsPage() {
  const rel = '../', url = SITE + 'creators/';
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / Creator Corner</p>
<h1 class="d">Creator <span>Corner</span></h1>
<p class="lede">Original manga and comics by independent creators, free to read right here on Inkdex. Made something? Share it with readers.</p>
<p><a class="cta" href="${SUBMIT}" rel="noopener" target="_blank">Submit your manga →</a></p>
<h2 class="d">Read now</h2>
<ul class="wk">${WORKS.map(w => workCard(w, rel)).join('')}</ul>
<h2 class="d" id="rules">Requirements</h2>
<p>Every submission is checked by hand before it goes live. To be accepted, your work must meet all of these:</p>
<ol class="rules">
<li><b>100% your own original work</b>You wrote and drew it yourself, or with collaborators who agree to it being posted. No fan comics of existing series, no tracing, no reposts of someone else's pages.</li>
<li><b>No AI-generated art</b>Digital tools are fine, but the pages have to be drawn by a person.</li>
<li><b>Rated All ages or Teen (13+)</b>No sexual content or nudity, no extreme gore, no hate speech, harassment or bullying, and no real people shown in a harmful way.</li>
<li><b>A complete first chapter</b>At least 4 pages plus a cover, in reading order. A one-shot is fine.</li>
<li><b>Good, readable quality</b>PNG, JPG or WebP, at least 800 pixels wide, with lettering you can read on a phone. English is preferred. Other languages are welcome if you note the language.</li>
<li><b>You are 13 or older</b>If you're under 18, a parent or guardian needs to be OK with you submitting.</li>
<li><b>You keep your rights</b>Your work stays yours. Submitting just gives Inkdex permission to show it for free with your name on it. You can ask for it to be taken down at any time, and it will be.</li>
</ol>
${coinsSection()}
<h2 class="d">How to submit</h2>
<ol>
<li>Make a free GitHub account if you don't have one. It takes a minute and lets you upload images.</li>
<li>Press <b>Submit your manga</b>, fill in the short form and drag in your cover and pages.</li>
<li>Within a few minutes, our bot checks your form and images and replies with a checklist. If anything needs fixing, edit your submission and it checks again.</li>
<li>A person then gives the art a final look, usually within a few days. Once it's approved, it goes live automatically with your name and link, and you get the link in a reply.</li>
<li>To add the next chapter later, submit it from the same GitHub account with the exact same title.</li>
</ol>
<p><a class="cta" href="${SUBMIT}" rel="noopener" target="_blank">Submit your manga →</a></p>
<p class="note">Want your work removed, or spotted something that breaks the rules? <a href="https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new" rel="noopener" target="_blank">Let us know</a> and we'll act on it quickly.</p>`;
  return ccPage({ title: 'Creator Corner: Read and Share Original Manga for Free | Inkdex', desc: 'Read original manga and comics by independent creators for free, or submit your own. See the requirements and how to share your work on Inkdex.', url, rel, body, jsonld: [] });
}

function workPage(w) {
  const rel = '../../', url = SITE + `community/${w.slug}/`;
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}creators/">Creator Corner</a> / ${esc(w.title)}</p>
<section class="hero"><div class="cover"><img src="${w.cover}" alt="${esc(w.title)} cover" width="600" height="900" style="width:100%;height:100%;object-fit:cover;display:block"></div><div>
<h1 class="d">${esc(w.title)}<span class="tag">${esc(w.rating)}</span></h1>
<ul class="facts"><li>By ${credit(w)}</li>${w.genres.map(g => `<li>${esc(g)}</li>`).join('')}<li>${esc(w.status || 'Ongoing')}</li></ul>
<p class="lede">${esc(w.blurb)}</p>
<p><a class="cta" href="1/">Start reading →</a></p></div></section>
<h2 class="d">Chapters</h2>
<ul class="chap">${w.chapters.map((c, i) => `<li><a href="${i + 1}/"><span>Chapter ${i + 1}: ${esc(c.title)}</span><span>${c.pages.length} pages →</span></a></li>`).join('')}</ul>
<p class="note">${esc(w.title)} is shared by its creator on Inkdex Creator Corner. All rights belong to ${esc(w.creator)}.</p>`;
  return ccPage({ title: `Read ${w.title} by ${w.creator} free | Inkdex Creator Corner`, desc: `${w.blurb} Read it free on Inkdex Creator Corner.`, url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'ComicSeries', name: w.title, author: { '@type': 'Person', name: w.creator }, description: w.blurb, genre: w.genres, url, isAccessibleForFree: true }] });
}

function readerPage(w, i) {
  const c = w.chapters[i], n = i + 1, rel = '../../../', url = SITE + `community/${w.slug}/${n}/`;
  const nav = `<nav class="rnav" aria-label="Chapter navigation">${i > 0 ? `<a href="../${n - 1}/">← Chapter ${n - 1}</a>` : `<a href="../">← ${esc(w.title)}</a>`}${i < w.chapters.length - 1 ? `<a href="../${n + 1}/">Chapter ${n + 1} →</a>` : `<a href="${rel}creators/">More from Creator Corner →</a>`}</nav>`;
  const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}creators/">Creator Corner</a> / <a href="../">${esc(w.title)}</a> / Chapter ${n}</p>
<h1 class="d" style="font-size:clamp(24px,3.4vw,34px)">${esc(w.title)}: <span>${esc(c.title)}</span></h1>
<p class="note">By ${credit(w)} · ${esc(w.rating)} · Scroll down to read</p>
${nav}<div class="reader">${c.pages.map((p, k) => `<img src="${p}" alt="${esc(w.title)} chapter ${n}, page ${k + 1}" loading="${k < 2 ? 'eager' : 'lazy'}" width="800" height="1200">`).join('')}</div>${nav}
<p class="note" style="text-align:center">Enjoyed it? ${w.creatorLink ? `Follow ${credit(w)} to support them.` : `Share it with a friend.`}</p>`;
  return ccPage({ title: `${w.title} Chapter ${n}: ${c.title} | Read free on Inkdex`, desc: `Read ${w.title} chapter ${n} by ${w.creator} free on Inkdex Creator Corner.`, url, rel, body, jsonld: [] });
}

write(path.join(root, 'creators', 'index.html'), creatorsPage());
WORKS.forEach(w => {
  // Page images live in community/<slug>/<n>/ next to the generated reader pages.
  write(path.join(root, 'community', w.slug, 'index.html'), workPage(w));
  w.chapters.forEach((c, i) => write(path.join(root, 'community', w.slug, String(i + 1), 'index.html'), readerPage(w, i)));
});

const today = new Date().toISOString().slice(0, 10);
const urls = [SITE, SITE + 'manga/', ...GENRES.map(g => SITE + 'genre/' + slug(g) + '/'), ...OFF.map(m => SITE + 'manga/' + m.slug + '/'), SITE + 'creators/', ...WORKS.flatMap(w => [SITE + 'community/' + w.slug + '/', ...w.chapters.map((c, i) => SITE + 'community/' + w.slug + '/' + (i + 1) + '/')])];
write(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// Crawlable links on the home page, so search engines find every page.
const links = `<!--seo-links--><section class="seo" aria-label="All series"><div class="sh"><div><h2 class="d">Every series, A to Z</h2><p>Each with its own page of official places to read</p></div></div><ul class="azl">${[...OFF].sort((a, b) => a.title.localeCompare(b.title)).map(m => `<li><a href="manga/${m.slug}/">${esc(m.title)}</a></li>`).join('')}</ul><p class="azg">${GENRES.map(g => `<a href="genre/${slug(g)}/">Best ${esc(g.toLowerCase())} manga</a>`).join('')}</p></section><!--/seo-links-->`;
let home = html.replace(/<!--seo-links-->[\s\S]*?<!--\/seo-links-->/, '');
home = home.replace(/\/\*readers\*\/[\s\S]*?\/\*\/readers\*\//, '/*readers*/' + JSON.stringify(Object.fromEntries(Object.entries(READERS).map(([k, v]) => [k, v.mal ? { readers: v.readers, mal: v.mal } : { readers: v.readers, kitsu: v.kitsu }]))).replace(/</g, '\\u003c') + '/*/readers*/');
home = home.replace(/<!--cc-->[\s\S]*?<!--\/cc-->/, '');
const ccBlock = `<!--cc--><section class="ccb" aria-label="Creator Corner"><div><h2 class="d">Creator Corner</h2><p>Original manga by independent creators, free to read right here. Made your own? Post it for readers to find.</p><div class="btns"><a href="creators/">Read now</a><a href="creators/#rules">Post your manga</a></div></div><ul class="ccw">${WORKS.slice(-2).map(w => `<li><a href="community/${w.slug}/"><img src="community/${w.slug}/${w.cover}" alt="${esc(w.title)} cover" loading="lazy" width="600" height="900"></a></li>`).join('')}<li class="add"><a href="creators/#rules"><span>+ Your manga here</span></a></li></ul></section><!--/cc-->`;
home = home.replace('<div class="ad" data-ad="footer">', ccBlock + '\n ' + links + '\n <div class="ad" data-ad="footer">');
fs.writeFileSync(path.join(root, 'index.html'), home);
console.log(`Built ${OFF.length} series pages, ${GENRES.length} genre pages, an A-Z index and a sitemap of ${urls.length} URLs.`);
