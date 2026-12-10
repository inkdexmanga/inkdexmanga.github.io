// /news/: short manga news items from data/news.json, each linking to its source. Also writes /news/feed.xml (RSS).
const fs = require('fs'), path = require('path');
module.exports = ({ OFF, page, esc, SITE, root, write }) => {
  const rel = '../', url = SITE + 'news/';
  const N = JSON.parse(fs.readFileSync(path.join(root, 'data', 'news.json'), 'utf8')).items.filter(x => x.source).sort((a, b) => b.date.localeCompare(a.date));
  const BY = Object.fromEntries(OFF.map(m => [m.title, m]));
  const fmt = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const id = x => x.date + '-' + x.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
  const body = `<style>.nw{list-style:none;padding:0;display:grid;gap:14px;max-width:760px}.nw li{border:3px solid var(--edge);border-radius:16px;padding:16px;background:var(--card)}.nw h2{margin:0 0 6px;font-size:21px;line-height:1.25}.nw time{font-size:14px;color:var(--soft);font-weight:700}.nw p{margin:8px 0}.nw .src{font-size:14px}</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / News</p>
<h1 class="d">Manga <span>news</span></h1>
<p class="lede">Short takes on what's happening in manga: series endings, new anime and big announcements. Every item links to the original report. <a href="feed.xml">RSS feed</a>.</p>
${N.length ? `<ul class="nw">${N.map(x => { const m = x.series && BY[x.series]; return `<li id="${id(x)}"><time datetime="${x.date}">${fmt(x.date)}</time><h2 class="d">${esc(x.title)}</h2><p>${esc(x.text)}</p><p class="src">Source: <a href="${esc(x.source)}" rel="noopener nofollow" target="_blank">${esc(x.sourceName || new URL(x.source).hostname)}</a>${m ? ` · <a href="${rel}manga/${m.slug}/">Where to read ${esc(m.title)}</a>` : ''}</p></li>`; }).join('')}</ul>` : '<p>No news yet. Check back soon.</p>'}
<p style="margin-top:20px"><a href="${rel}releases/">📅 Release calendar</a> · <a href="${rel}anime-to-manga/">📖 Where does the anime end?</a> · <a href="${rel}new/">🆕 New this season</a></p>`;
  const x = s => String(s).replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
  write(path.join(root, 'news', 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Inkdex manga news</title><link>${url}</link><description>Short manga news from Inkdex, each linked to its source.</description><language>en</language>\n${N.slice(0, 30).map(i => `<item><title>${x(i.title)}</title><link>${url}#${id(i)}</link><guid isPermaLink="false">${id(i)}</guid><pubDate>${new Date(i.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${x(i.text + ' Source: ' + i.source)}</description></item>`).join('\n')}\n</channel></rss>\n`);
  return page({ title: 'Manga News: Series Endings, Anime Announcements and More | Inkdex', desc: 'Short manga news updates: series that are ending, new anime adaptations and big announcements, each linked to the original source.', url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Inkdex manga news', url }] });
};
