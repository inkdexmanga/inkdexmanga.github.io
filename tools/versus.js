// /vs/<a>-vs-<b>/: side-by-side comparison pages for manga people often weigh against each other.
// Everything on the page comes from the catalog (year, status, volumes, genres, author, publisher, anime),
// so add a pair by adding two catalog titles to PAIRS.
const PAIRS = [
  ['Naruto', 'Bleach'], ['Naruto', 'One Piece'], ['One Piece', 'Bleach'], ['One Piece', 'Dragon Ball'], ['Naruto', 'Dragon Ball'],
  ['Jujutsu Kaisen', 'Chainsaw Man'], ['Jujutsu Kaisen', 'Demon Slayer'], ['Jujutsu Kaisen', 'My Hero Academia'], ['Jujutsu Kaisen', 'Dandadan'],
  ['Chainsaw Man', 'Dandadan'], ['Demon Slayer', 'Attack on Titan'], ['Demon Slayer', 'Naruto'], ['Kaiju No. 8', 'Jujutsu Kaisen'],
  ['Berserk', 'Vagabond'], ['Berserk', 'Vinland Saga'], ['Vinland Saga', 'Vagabond'], ['Attack on Titan', 'Berserk'],
  ['Death Note', 'Monster'], ['Monster', '20th Century Boys'], ['Death Note', 'Code Geass'],
  ['Solo Leveling', 'Tower of God'], ['Solo Leveling', "Omniscient Reader's Viewpoint"], ['Solo Leveling', 'The Beginning After the End'], ['Tower of God', 'The God of High School'],
  ['Haikyu!!', 'Slam Dunk'], ['Blue Lock', 'Ao Ashi'], ['Blue Lock', 'Haikyu!!'],
  ['Hunter x Hunter', 'Yu Yu Hakusho'], ['Hunter x Hunter', 'One Piece'], ['Fullmetal Alchemist', 'Attack on Titan'], ['Fullmetal Alchemist', 'Hunter x Hunter'],
  ['Mob Psycho 100', 'One-Punch Man'], ['Tokyo Ghoul', 'Parasyte'], ['Uzumaki', 'Gyo'],
  ['Kagurabachi', 'Sakamoto Days'], ['Sakamoto Days', 'Spy x Family'], ['Spy x Family', 'Kaguya-sama: Love Is War'], ['Horimiya', 'Kaguya-sama: Love Is War'],
  ["Frieren: Beyond Journey's End", 'Dungeon Meshi'], ["Frieren: Beyond Journey's End", 'Mushoku Tensei: Jobless Reincarnation'],
  ['That Time I Got Reincarnated as a Slime', 'Mushoku Tensei: Jobless Reincarnation'],
  ['Fruits Basket', 'Ouran High School Host Club'], ['Nana', 'Paradise Kiss'], ['Your Lie in April', 'A Silent Voice'],
  ['Black Clover', 'Naruto'], ['Fire Force', 'Soul Eater'], ['Dr. Stone', 'The Promised Neverland'], ['Oshi no Ko', 'Kaguya-sama: Love Is War'],
];

module.exports = ({ OFF, page, esc, SITE, CONFIG, write, path, root, NO_ANIME, PUBNAME, readHours }) => {
  const BY = Object.fromEntries(OFF.map(m => [m.title, m]));
  const pairs = PAIRS.filter(([a, b]) => BY[a] && BY[b]).map(([a, b]) => [BY[a], BY[b]]);
  const key = (a, b) => `${a.slug}-vs-${b.slug}`;
  const amz = q => 'https://www.amazon.com/s?k=' + encodeURIComponent(q + ' manga volume 1') + '&tag=' + encodeURIComponent(CONFIG.amazonTag);
  const anime = m => !NO_ANIME.has(m.title);
  const len = m => m.vols ? `${m.vols} volume${m.vols === 1 ? '' : 's'}${m.status === 'Ongoing' ? ' so far' : ''}` : (m.status === 'Ongoing' ? 'Ongoing' : 'Not listed');
  const hrs = m => { const h = readHours(m); return h ? `About ${h} hour${h === 1 ? '' : 's'}` : '—'; };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const map = {};
  const reasons = (m, o) => {
    const r = [], g = m.genres.filter(x => !o.genres.includes(x));
    if (g.length) r.push(`you want more ${list(g.slice(0, 2).map(x => x.toLowerCase()))}`);
    if (m.vols && o.vols && m.vols * 1.5 < o.vols) r.push(`you want something shorter (${m.vols} volumes against ${o.vols})`);
    if (m.vols && o.vols && m.vols > o.vols * 1.5) r.push(`you want a long story to sink into (${m.vols} volumes)`);
    if (m.status === 'Finished' && o.status !== 'Finished') r.push('you want a story with an ending you can read today');
    if (m.status === 'Ongoing' && o.status !== 'Ongoing') r.push('you want to follow new chapters as they come out');
    if (m.year && o.year && m.year + 8 <= o.year) r.push(`you like classics (it started in ${m.year})`);
    if (m.year && o.year && m.year >= o.year + 8) r.push(`you want something newer (it started in ${m.year})`);
    if (anime(m) && !anime(o)) r.push('you want an anime to watch afterwards');
    if (!r.length) r.push(`the story sounds more like you: ${m.blurb.charAt(0).toLowerCase() + m.blurb.slice(1).replace(/\.$/, '')}`);
    return r;
  };
  const urls = [];
  for (const [a, b] of pairs) {
    const rel = '../../', k = key(a, b), url = SITE + 'vs/' + k + '/';
    (map[a.title] = map[a.title] || []).push([b, 'vs/' + k + '/']);
    (map[b.title] = map[b.title] || []).push([a, 'vs/' + k + '/']);
    const shared = a.genres.filter(x => b.genres.includes(x));
    const rows = [
      ['Author', m => esc(m.author)], ['Started', m => m.year || '—'], ['Status', m => esc(m.status || '—')], ['Length', m => esc(len(m))],
      ['Reading time', m => hrs(m)], ['Genres', m => esc(m.genres.join(', '))], ['Publisher', m => esc(PUBNAME[m.pub] || 'Other')], ['Anime', m => anime(m) ? 'Yes' : 'Not yet'],
    ];
    const longer = a.vols && b.vols && a.vols !== b.vols ? (a.vols > b.vols ? a : b) : null;
    const faq = [
      [`Is ${a.title} better than ${b.title}?`, `Neither is simply better; they suit different moods. ${shared.length ? `Both are ${list(shared.map(x => x.toLowerCase()))} manga. ` : ''}Read ${a.title} if ${reasons(a, b)[0]}. Read ${b.title} if ${reasons(b, a)[0]}.`],
      ...(longer ? [[`Which is longer, ${a.title} or ${b.title}?`, `${longer.title} is longer: ${len(longer)}, against ${len(longer === a ? b : a)} for ${(longer === a ? b : a).title}.`]] : []),
      [`Are ${a.title} and ${b.title} finished?`, a.status === b.status && a.status ? `Both are ${a.status.toLowerCase()}.` : `${a.title} is ${(a.status || 'unknown').toLowerCase()}. ${b.title} is ${(b.status || 'unknown').toLowerCase()}.`],
    ];
    const side = m => `<div class="vsc"><a href="${rel}manga/${m.slug}/"><img src="${rel}covers/${m.slug}.svg" alt="${esc(m.title)} cover" width="200" height="300"></a><h2 class="d">${esc(m.title)}</h2><p>${esc(m.blurb)}</p></div>`;
    const body = `<style>.vsh{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:start;margin:10px 0 26px}.vsc{text-align:center}.vsc img{width:min(200px,100%);height:auto;border:3px solid var(--edge);border-radius:10px;box-shadow:5px 5px 0 var(--edge)}.vsc h2{font-size:22px;margin:12px 0 6px}.vsc p{margin:0;font-size:15px}
.vsx{align-self:center;font:900 30px "Dela Gothic One","Arial Black",sans-serif;background:var(--red);color:#fff;border:3px solid var(--edge);border-radius:50%;width:64px;height:64px;display:grid;place-items:center;transform:rotate(-8deg)}
.vst{width:100%;border-collapse:collapse;margin:0 0 26px;font-size:15px}.vst th,.vst td{border:2px solid var(--edge);padding:10px 12px;text-align:left;vertical-align:top}.vst thead th{background:var(--bg2)}.vst tbody th{width:22%}
.vsr{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:0 0 26px}.vsr .box h2{margin-top:0;font-size:20px}.vsr ul{margin:0;padding-left:20px}.vsr .acts{display:flex;flex-wrap:wrap;gap:10px 16px;margin-top:12px;font-weight:900}
@media(max-width:640px){.vsh{grid-template-columns:1fr 1fr}.vsx{grid-column:1/-1;grid-row:1;justify-self:center;width:52px;height:52px;font-size:24px}.vsc p{display:none}.vsr{grid-template-columns:1fr}.vst{font-size:14px}.vst th,.vst td{padding:8px}}</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}vs/">Manga vs manga</a> / ${esc(a.title)} vs ${esc(b.title)}</p>
<h1 class="d">${esc(a.title)} <span>vs</span> ${esc(b.title)}</h1>
<p class="lede">Which should you read first? Here's how they compare, side by side${shared.length ? `. Both are ${esc(list(shared.map(x => x.toLowerCase())))} manga, but they're not the same ride` : ''}.</p>
<div class="vsh">${side(a)}<div class="vsx" aria-hidden="true">VS</div>${side(b)}</div>
<table class="vst"><caption style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${esc(a.title)} and ${esc(b.title)} compared</caption><thead><tr><th scope="col"></th><th scope="col">${esc(a.title)}</th><th scope="col">${esc(b.title)}</th></tr></thead><tbody>${rows.map(([l, f]) => `<tr><th scope="row">${l}</th><td>${f(a)}</td><td>${f(b)}</td></tr>`).join('')}</tbody></table>
<div class="vsr">${[[a, b], [b, a]].map(([m, o]) => `<div class="box"><h2 class="d">Read ${esc(m.title)} if…</h2><ul>${reasons(m, o).map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="acts"><a href="${rel}manga/${m.slug}/">Where to read it legally →</a><a href="${amz(m.title)}" target="_blank" rel="sponsored noopener">Volume 1 on Amazon →</a></div></div>`).join('')}</div>
<p>Still can't decide? <a href="${rel}roulette/">Let the manga roulette pick for you</a>, or <a href="${rel}taste-quiz/">take the taste quiz</a>.</p>
<h2 class="d">Questions</h2>${faq.map(([q, x]) => `<h3>${esc(q)}</h3><p>${esc(x)}</p>`).join('')}
<h2 class="d">More comparisons</h2><ul class="links">${pairs.filter(p => p[0] !== a || p[1] !== b).sort((p, q) => ([q[0], q[1]].some(m => m === a || m === b)) - ([p[0], p[1]].some(m => m === a || m === b))).slice(0, 18).map(([x, y]) => `<li><a href="${rel}vs/${key(x, y)}/">${esc(x.title)} vs ${esc(y.title)}</a></li>`).join('')}</ul>
<p class="note">As an Amazon Associate, Inkdex earns from qualifying purchases.</p>`;
    write(path.join(root, 'vs', k, 'index.html'), page({
      title: `${a.title} vs ${b.title}: Which Manga Should You Read? | Inkdex`,
      desc: `${a.title} vs ${b.title} compared: length, reading time, status, genres and anime. Plus which one to read first for your taste.`,
      url, rel, body,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Inkdex', SITE], ['Manga vs manga', SITE + 'vs/'], [`${a.title} vs ${b.title}`, url]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) }],
    }));
    urls.push(url);
  }
  const rel = '../', url = SITE + 'vs/';
  write(path.join(root, 'vs', 'index.html'), page({
    title: 'Manga vs Manga: Side-by-Side Comparisons | Inkdex', desc: 'Naruto vs Bleach, Jujutsu Kaisen vs Chainsaw Man, Berserk vs Vagabond and more: manga compared side by side so you know which to read first.', url, rel, jsonld: [],
    body: `<p class="crumb"><a href="${rel}">Inkdex</a> / Manga vs manga</p><h1 class="d">Manga <span>vs</span> manga</h1><p class="lede">Torn between two series? Compare them side by side: length, reading time, genres, status and anime.</p><ul class="links">${pairs.map(([a, b]) => `<li><a href="${rel}vs/${key(a, b)}/">${esc(a.title)} vs ${esc(b.title)}</a></li>`).join('')}</ul>`,
  }));
  urls.push(url);
  return { urls, map };
};
