#!/usr/bin/env node
// Fetches real reader counts (MyAnimeList "members") for every series in the catalog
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
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'inkdex-readers' } });
    if (r.ok) return r.json();
    await sleep(r.status === 429 ? 4000 : 1500);
  }
  throw new Error('failed ' + url);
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

(async () => {
  const res = {};
  for (const m of OFF) {
    try {
      const q = encodeURIComponent(m.title.split(':')[0]);
      const data = await get(`https://api.jikan.moe/v4/manga?q=${q}&limit=10&order_by=members&sort=desc`);
      const hit = pick(m, data.data || []);
      if (hit && hit.members) res[m.title] = { readers: hit.members, mal: hit.mal_id };
      else if (prev[m.title]) res[m.title] = prev[m.title];
      console.log(m.title, '->', hit ? `${hit.title} (${hit.members})` : 'no match');
    } catch (e) {
      console.log(m.title, 'error', e.message);
      if (prev[m.title]) res[m.title] = prev[m.title];
    }
    await sleep(1300); // Jikan allows about 1 request per second
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(res, null, 1) + '\n');
  console.log(`Saved reader counts for ${Object.keys(res).length} of ${OFF.length} series.`);
})();
