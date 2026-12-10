// /releases/: upcoming English manga volumes (from data/releases.json, each with a source) and complete box sets.
const fs = require('fs'), path = require('path');
module.exports = ({ OFF, page, esc, SITE, CONFIG, root, readersOf }) => {
  const rel = '../', url = SITE + 'releases/';
  const R = JSON.parse(fs.readFileSync(path.join(root, 'data', 'releases.json'), 'utf8'));
  const BY = Object.fromEntries(OFF.map(m => [m.title, m]));
  const amz = q => 'https://www.amazon.com/s?k=' + encodeURIComponent(q) + '&tag=' + encodeURIComponent(CONFIG.amazonTag);
  const items = R.items.filter(x => BY[x.series]).sort((a, b) => a.date.localeCompare(b.date));
  const fmt = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const month = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  let last = '';
  const rows = items.map(x => { const m = BY[x.series], mh = month(x.date) !== last ? `<li class="rlm" data-date="${x.date.slice(0, 7)}-31"><h2 class="d">${month(x.date)}</h2></li>` : ''; last = month(x.date);
    return mh + `<li class="rli" data-date="${x.date}"><a href="${rel}manga/${m.slug}/"><img src="${rel}covers/${m.slug}.svg" alt="${esc(m.title)}" width="60" height="90" loading="lazy"></a><div><b>${esc(x.item)}</b><small>📅 ${fmt(x.date)} · <a href="${esc(x.source)}" rel="noopener nofollow" target="_blank">source</a></small></div><a class="rlb" href="${amz(x.item)}" target="_blank" rel="sponsored noopener">Preorder</a></li>`; }).join('');
  const ongoing = OFF.filter(m => m.status === 'Ongoing').sort((a, b) => readersOf(b) - readersOf(a)).slice(0, 24);
  const boxes = OFF.filter(m => m.status === 'Finished' && m.vols >= 5).sort((a, b) => readersOf(b) - readersOf(a)).slice(0, 18);
  const tile = (m, label, q) => `<li><a href="${rel}manga/${m.slug}/" aria-label="${esc(m.title)}"><img src="${rel}covers/${m.slug}.svg" alt="" width="90" height="135" loading="lazy"></a><b>${esc(m.title)}</b><small>${label}</small><a class="rlb" href="${amz(q)}" target="_blank" rel="sponsored noopener">Amazon</a></li>`;
  const body = `<style>
.rl{list-style:none;padding:0;margin:0;display:grid;gap:10px}.rlm h2{margin:18px 0 0}
.rli{display:grid;grid-template-columns:60px minmax(0,1fr) auto;gap:12px;align-items:center;border:2px solid var(--edge);border-radius:14px;padding:10px;background:var(--card)}
.rli img{width:60px;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:4px;display:block}.rli b{display:block;line-height:1.3}.rli small{color:var(--soft)}
.rlb{font-weight:900;font-size:14px;text-decoration:none;border:2px solid var(--edge);border-radius:10px;padding:8px 12px;background:#f2a900;color:#111!important;white-space:nowrap;text-align:center}
.rlg{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:14px}.rlg li{display:flex;flex-direction:column;gap:4px}
.rlg img{width:100%;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:6px;display:block}.rlg b{line-height:1.25;font-size:15px}.rlg small{color:var(--soft);font-size:13px;flex:1}
.rl .gone{display:none}
</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / Release calendar</p>
<h1 class="d">Manga release <span>calendar</span></h1>
<p class="lede">Upcoming English manga volumes and box sets, with preorder links. Every date links to where we found it. Dates can move, so check the store page before you buy.</p>
${rows ? `<ul class="rl" id="rl">${rows}</ul><p id="rlNone" hidden>No upcoming dates listed right now. Check back soon.</p>` : `<p>No upcoming dates listed right now. Check back soon.</p>`}
<p class="note">Last checked ${fmt(R.checked)}.</p>
<h2 class="d">Newest volumes of ongoing series</h2>
<p>These series are still coming out. Tap to see the newest volume, or preorder the next one.</p>
<ul class="rlg">${ongoing.map(m => tile(m, m.vols ? m.vols + ' volumes so far in Japan' : 'Ongoing', m.title + ' manga newest volume')).join('')}</ul>
<h2 class="d" id="box-sets">Complete box sets</h2>
<p>Finished series you can get in one go: great gifts and the best value per volume. Box set editions vary by series.</p>
<ul class="rlg">${boxes.map(m => tile(m, 'Complete in ' + m.vols + ' volumes', m.title + ' manga box set')).join('')}</ul>
<p style="margin-top:22px"><a href="${rel}gift-finder/">🎁 Gift finder</a> · <a href="${rel}completed-manga/">✅ Completed manga</a> · <a href="${rel}how-long-to-read/">⌛ How long to read</a></p>
<p class="disc">Prices and availability change. As an Amazon Associate, Inkdex earns from qualifying purchases at no extra cost to you.</p>
<script>(()=>{const t=new Date().toISOString().slice(0,10),l=document.getElementById('rl');if(!l)return;l.querySelectorAll('[data-date]').forEach(e=>{if(e.dataset.date<t)e.classList.add('gone')});l.querySelectorAll('.rlm').forEach(h=>{let n=h.nextElementSibling,any=false;while(n&&!n.classList.contains('rlm')){if(!n.classList.contains('gone'))any=true;n=n.nextElementSibling}h.classList.toggle('gone',!any)});if(!l.querySelector('.rli:not(.gone)'))document.getElementById('rlNone').hidden=false})()</script>`;
  return page({ title: 'Manga Release Calendar: Upcoming Volumes & Box Sets | Inkdex', desc: 'Upcoming English manga volume release dates with preorder links, the newest volumes of ongoing series, and complete manga box sets.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Upcoming manga releases', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.item })) }] });
};
