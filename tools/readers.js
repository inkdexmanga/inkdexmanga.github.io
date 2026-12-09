#!/usr/bin/env node
// Fetches real reader counts (Kitsu first-party numbers, MyAnimeList when reachable) (MyAnimeList "members") for every series in the catalog
// through the free Jikan API, and saves them to data/readers.json.
// Run by GitHub Actions every week (.github/workflows/readers.yml). No dependencies.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const a = html.indexOf('const S=('), b = html.indexOf('.map((m,i)=>({...m', a);
const OFF = new Function(html.slice(a, b) + '; return OFF;')();
const out = path.join(root, 'data', 'readers.json');
const prev = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');

async function get(url, tries = 4) {
  let last = 0;
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'inkdex-readers' } });
    if (r.ok) return r.json();
    last = r.status;
    await sleep(r.status === 429 ? 4000 : 1500);
  }
  throw new Error('HTTP ' + last);
}

function pick(m, list) {
  const tokens = m.author.toLowerCase().split(/[\s,.]+/).filter(t => t.length > 2);
  const byAuthor = x => (x.authors || []).some(au => tokens.some(t => au.name.toLowerCase().includes(t)));
  const titles = x => [x.title, x.title_english, ...(x.titles || []).map(t => t.title)].map(norm);
  const want = norm(m.title.split(':')[0]);
  const ok = list.filter(x => ['Manga', 'Manhwa', 'Manhua', 'One-shot'].includes(x.type) || !x.type);
  return ok.find(x => byAuthor(x) && titles(x).some(t => t.startsWith(want) || want.startsWith(t)))
    || ok.find(x => byAuthor(x))
    || null;
}

// Fallback source: Kitsu's count of users with the series in their library.
async function kitsu(m) {
  // Most series live at kitsu.app/manga/<title-slug>; try that exact page first.
  const slug = m.title.toLowerCase().replace(/&/g, 'and').replace(/['’!]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const direct = await get(`https://kitsu.io/api/edge/manga?filter[slug]=${slug}`, 2).catch(() => null);
  const d = direct && direct.data && direct.data[0];
  const q = encodeURIComponent(m.title.split(':')[0]);
  const j = await get(`https://kitsu.io/api/edge/manga?filter[text]=${q}&page[limit]=10`, 2);
  const want = norm(m.title.split(':')[0]);
  const names = x => [x.attributes.canonicalTitle, ...Object.values(x.attributes.titles || {}), ...(x.attributes.abbreviatedTitles || [])].map(norm);
  const cands = (j.data || []).filter(x => names(x).some(t => t.startsWith(want)));
  // Prefer an exact title match, otherwise the most-read candidate (spinoffs have far fewer readers).
  const byReaders = list => list.sort((a, b) => (b.attributes.userCount || 0) - (a.attributes.userCount || 0))[0];
  const hit = byReaders(cands.filter(x => names(x).includes(want))) || byReaders(cands);
  // Use whichever of the two lookups has more readers (the main series always beats spinoffs and one-shots).
  if (d && d.attributes.slug === slug && d.attributes.userCount > 500) return { readers: d.attributes.userCount, src: 'kitsu', kitsu: slug };
  const best = [d, hit].filter(x => x && x.attributes.userCount).sort((a, b) => b.attributes.userCount - a.attributes.userCount)[0];
  return best ? { readers: best.attributes.userCount, src: 'kitsu', kitsu: best.attributes.slug } : null;
}

(async () => {
  const res = {}, log = [];
  for (const m of OFF) {
    let got = null, note = '';
    try {
      const q = encodeURIComponent(m.title.split(':')[0]);
      const data = await get(`https://api.jikan.moe/v4/manga?q=${q}&limit=10&order_by=members&sort=desc`);
      const hit = pick(m, data.data || []);
      if (hit && hit.members) got = { readers: hit.members, mal: hit.mal_id };
      note = hit ? `mal: ${hit.title}` : `mal: no match in ${(data.data || []).length} results`;
    } catch (e) { note = 'mal error: ' + e.message; }
    if (!got) {
      try { got = await kitsu(m); note += got ? ' | kitsu ok' : ' | kitsu: no match'; }
      catch (e) { note += ' | kitsu error: ' + e.message; }
    }
    if (!got && prev[m.title]) { got = prev[m.title]; note += ' | kept previous'; }
    if (got) res[m.title] = got;
    log.push(`${m.title}: ${got ? got.readers : '-'} (${note})`);
    console.log(log[log.length - 1]);
    await sleep(1300); // Jikan allows about 1 request per second
  }
  fs.writeFileSync(path.join(root, 'data', 'readers-log.txt'), new Date().toISOString() + '\n' + log.join('\n') + '\n');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(res, null, 1) + '\n');
  console.log(`Saved reader counts for ${Object.keys(res).length} of ${OFF.length} series.`);
})();
