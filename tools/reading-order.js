// /reading-order/: reading order guides for manga franchises with sequels, prequels or parts.
// Each step: [name, note, kind] where kind is 'main' (the core path) or 'extra' (optional).
const ORDERS = [
  { title: "JoJo's Bizarre Adventure", intro: 'JoJo is told in parts, each with a new JoJo and often a new setting. Parts 1 to 6 are one continuity; Part 7 starts a new universe.', steps: [
    ['Part 1: Phantom Blood', 'Jonathan Joestar versus Dio in Victorian England. Short, and where it all begins.', 'main'],
    ['Part 2: Battle Tendency', 'Joseph Joestar, the most fun JoJo, fights ancient beings in the 1930s.', 'main'],
    ['Part 3: Stardust Crusaders', 'Stands arrive. A road trip from Japan to Egypt to stop Dio.', 'main'],
    ['Part 4: Diamond Is Unbreakable', 'A quiet Japanese town with a serial killer hiding in it.', 'main'],
    ['Part 5: Golden Wind', 'Giorno Giovanna rises through the Italian mafia.', 'main'],
    ['Part 6: Stone Ocean', 'Jolyne Cujoh, framed and sent to prison in Florida. Ends the first universe.', 'main'],
    ['Part 7: Steel Ball Run', 'A new universe: a horse race across 1890s America. Many fans\' favorite.', 'main'],
    ['Part 8: JoJolion', 'A mystery in a new Morioh after a disaster.', 'main'],
    ['Part 9: The JOJOLands', 'The newest part, set in Hawaii.', 'main'],
    ['Thus Spoke Kishibe Rohan', 'Short side stories about a manga artist from Part 4. Read any time after Part 4.', 'extra'] ] },
  { title: 'Dragon Ball', intro: 'In Japan Dragon Ball is one 42-volume series. In English, VIZ split it: "Dragon Ball" (vols 1–16) and "Dragon Ball Z" (vols 17–42). Same story, keep going.', steps: [
    ['Dragon Ball (volumes 1–16)', 'Young Goku\'s adventures and the World Martial Arts Tournaments. The 3-in-1 editions collect the same chapters.', 'main'],
    ['Dragon Ball Z (volumes 17–42 in Japan\'s numbering)', 'Adult Goku, the Saiyans, Frieza, Cell and Buu.', 'main'],
    ['Dragon Ball Super', 'The official continuation, drawn by Toyotarou with story by Akira Toriyama. Picks up after the Buu saga.', 'main'] ] },
  { title: 'Naruto', intro: 'Naruto is complete in 72 volumes. The story continues with his son Boruto.', steps: [
    ['Naruto (72 volumes)', 'The full original story.', 'main'],
    ['Naruto: The Seventh Hokage and the Scarlet Spring', 'One volume that bridges Naruto and Boruto.', 'extra'],
    ['Boruto: Naruto Next Generations', 'Naruto\'s son and the next generation of ninja.', 'main'],
    ['Boruto: Two Blue Vortex', 'The ongoing second part of Boruto, after a time skip.', 'main'] ] },
  { title: 'Jujutsu Kaisen', intro: 'There is a one-volume prequel. You can read it first or after volume 1; many fans read it first because the anime movie came out before season 2.', steps: [
    ['Jujutsu Kaisen 0', 'Prequel about Yuta Okkotsu, one volume. Introduces characters who return later.', 'main'],
    ['Jujutsu Kaisen (30 volumes)', 'The main story, now complete.', 'main'],
    ['Jujutsu Kaisen Modulo', 'A spin-off sequel set after the main story.', 'extra'] ] },
  { title: 'Tokyo Ghoul', intro: 'Tokyo Ghoul has two parts. Read them back to back.', steps: [
    ['Tokyo Ghoul (14 volumes)', 'Kaneki becomes half-ghoul.', 'main'],
    ['Tokyo Ghoul:re (16 volumes)', 'The sequel and conclusion. Starts after a time skip.', 'main'],
    ['Tokyo Ghoul [Jack]', 'A short prequel about two investigators. Optional, read any time.', 'extra'] ] },
  { title: 'Fairy Tail', intro: 'The main series is complete. A direct sequel continues the adventure.', steps: [
    ['Fairy Tail Zero', 'A prequel about the guild\'s founding. Best read after the main series or partway through.', 'extra'],
    ['Fairy Tail (63 volumes)', 'The main story.', 'main'],
    ['Fairy Tail: 100 Years Quest', 'The sequel, written by Hiro Mashima and drawn by Atsuo Ueda.', 'main'] ] },
  { title: 'The Seven Deadly Sins', intro: 'One complete series and a sequel about the next generation.', steps: [
    ['The Seven Deadly Sins (41 volumes)', 'Meliodas and the Sins.', 'main'],
    ['Four Knights of the Apocalypse', 'The sequel, following Meliodas\'s son and new heroes.', 'main'] ] },
  { title: 'Cardcaptor Sakura', intro: 'The original series is complete, and a sequel follows Sakura into middle school.', steps: [
    ['Cardcaptor Sakura', 'The original story: capturing the Clow Cards.', 'main'],
    ['Cardcaptor Sakura: Clear Card', 'The sequel, picking up right after the original.', 'main'] ] },
  { title: 'Chainsaw Man', intro: 'Chainsaw Man comes in parts. Just read in volume order.', steps: [
    ['Part 1: Public Safety Saga (volumes 1–11)', 'Denji joins Public Safety. Covered by season 1 of the anime and the Reze Arc movie.', 'main'],
    ['Part 2: Academy Saga (volume 12 on)', 'A new lead, Asa Mitaka, and Denji in high school.', 'main'] ] },
  { title: 'Rurouni Kenshin', intro: 'The original is complete; a sequel arc began in 2017.', steps: [
    ['Rurouni Kenshin (28 volumes)', 'The complete original story.', 'main'],
    ['Rurouni Kenshin: Hokkaido Arc', 'The sequel, set a few years later.', 'main'] ] },
  { title: 'Ghost in the Shell', intro: 'Masamune Shirow\'s manga has three books.', steps: [
    ['The Ghost in the Shell', 'Major Kusanagi and Section 9. The basis for the 1995 film.', 'main'],
    ['The Ghost in the Shell 1.5: Human-Error Processor', 'Side cases for Section 9.', 'extra'],
    ['The Ghost in the Shell 2: Man-Machine Interface', 'The sequel, following a new version of the Major.', 'main'] ] },
  { title: 'Sailor Moon', intro: 'Sailor Venus had her own manga before Sailor Moon. You can read it first or after.', steps: [
    ['Codename: Sailor V', 'Minako\'s solo adventures before the Sailor Guardians team up.', 'extra'],
    ['Sailor Moon', 'The main story, complete.', 'main'] ] },
  { title: 'Pluto', intro: 'Pluto is a complete, standalone retelling. It helps (but isn\'t needed) to know the original Astro Boy story it reimagines.', steps: [
    ['Astro Boy: "The Greatest Robot on Earth"', 'The Osamu Tezuka story Pluto is based on. Optional.', 'extra'],
    ['Pluto (8 volumes)', 'Naoki Urasawa\'s complete reimagining.', 'main'] ] },
  { title: 'Bleach', intro: 'Bleach is complete. Tite Kubo\'s later series shares its world.', steps: [
    ['Bleach (74 volumes)', 'The full story, through the Thousand-Year Blood War.', 'main'],
    ['Burn the Witch', 'A short series set in the same world, in London. Read after Bleach.', 'extra'] ] },
  { title: 'Dr. Stone', intro: 'The main series is complete, with a spin-off.', steps: [
    ['Dr. Stone (26 volumes)', 'The complete main story.', 'main'],
    ['Dr. Stone Reboot: Byakuya', 'A spin-off about Senku\'s father in space. Best after the main story.', 'extra'] ] },
  { title: 'My Hero Academia', intro: 'The main series is complete. Two spin-offs are set in the same world.', steps: [
    ['My Hero Academia (42 volumes)', 'Deku\'s full story, now complete.', 'main'],
    ['My Hero Academia: Vigilantes', 'A prequel about heroes working without a license. Read any time.', 'extra'],
    ['My Hero Academia: Team-Up Missions', 'Lighthearted side stories. Read any time.', 'extra'] ] },
];
module.exports = ({ OFF, page, esc, SITE, CONFIG, write, path, root, art }) => {
  const BY = Object.fromEntries(OFF.map(m => [m.title, m]));
  const amz = q => 'https://www.amazon.com/s?k=' + encodeURIComponent(q + ' manga') + '&tag=' + encodeURIComponent(CONFIG.amazonTag);
  const urls = [], map = {};
  for (const o of ORDERS) {
    const m = BY[o.title]; if (!m) throw new Error('reading-order: unknown ' + o.title);
    const rel = '../../', url = SITE + 'reading-order/' + m.slug + '/';
    map[m.title] = 'reading-order/' + m.slug + '/';
    let n = 0;
    const body = `<style>.ro2{list-style:none;padding:0;counter-reset:s;display:grid;gap:12px;max-width:760px}.ro2 li{border:3px solid var(--edge);border-radius:16px;padding:14px 16px 14px 64px;position:relative;background:var(--card)}
.ro2 li.main::before{counter-increment:s;content:counter(s);position:absolute;left:14px;top:14px;width:36px;height:36px;border-radius:50%;background:var(--red);color:#fff;display:grid;place-items:center;font:900 18px "Dela Gothic One","Arial Black",sans-serif}
.ro2 li.extra{border-style:dashed}.ro2 li.extra::before{content:"＋";position:absolute;left:14px;top:14px;width:36px;height:36px;border-radius:50%;border:2px dashed var(--edge);display:grid;place-items:center;font-weight:900}
.ro2 h2{margin:0 0 4px;font-size:19px}.ro2 p{margin:4px 0 8px}.ro2 .tag{font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:.05em;color:var(--soft)}.ro2 a.buy{font-weight:900;font-size:14px}</style>
<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}reading-order/">Reading orders</a> / ${esc(m.title)}</p>
<div class="hero"><div class="cover">${art(m)}</div><div><h1 class="d">${esc(m.title)} <span>reading order</span></h1><p class="lede">${esc(o.intro)}</p><p><a href="${rel}manga/${m.slug}/">Where to read ${esc(m.title)} legally →</a></p></div></div>
<ol class="ro2">${o.steps.map(([s, note, kind]) => `<li class="${kind}"><span class="tag">${kind === 'main' ? 'Main story' : 'Optional'}</span><h2 class="d">${esc(s)}</h2><p>${esc(note)}</p><a class="buy" href="${amz(s.replace(/\s*\(.*?\)/g, '').replace(/^Part \d+:\s*/, m.title + ' '))}" target="_blank" rel="sponsored noopener">Find it on Amazon →</a></li>`).join('')}</ol>
<p class="note">Numbered steps are the main story in order. Dashed ones are optional extras. As an Amazon Associate, Inkdex earns from qualifying purchases.</p>
<h2 class="d">More reading orders</h2><ul class="links">${ORDERS.filter(x => x !== o).map(x => `<li><a href="${rel}reading-order/${BY[x.title].slug}/">${esc(x.title)} reading order</a></li>`).join('')}</ul>`;
    const faq = [[`What order should I read ${m.title} in?`, o.steps.filter(s => s[2] === 'main').map(s => s[0]).join(', then ') + '.']];
    write(path.join(root, 'reading-order', m.slug, 'index.html'), page({ title: `${m.title} Reading Order: Every Part in Order | Inkdex`, desc: `The ${m.title} manga reading order: ${o.steps.filter(s => s[2] === 'main').map(s => s[0]).join(' → ')}. Plus optional spin-offs.`.slice(0, 300), url, rel, body, og: m.slug,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, { '@context': 'https://schema.org', '@type': 'ItemList', name: m.title + ' reading order', itemListElement: o.steps.filter(s => s[2] === 'main').map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s[0] })) }] }));
    urls.push(url);
  }
  const rel = '../', url = SITE + 'reading-order/';
  write(path.join(root, 'reading-order', 'index.html'), page({ title: 'Manga Reading Orders: Sequels, Prequels and Parts | Inkdex', desc: 'Manga reading order guides: JoJo parts, Dragon Ball and Super, Naruto and Boruto, Jujutsu Kaisen 0, Tokyo Ghoul:re and more.', url, rel, jsonld: [],
    body: `<p class="crumb"><a href="${rel}">Inkdex</a> / Reading orders</p><h1 class="d">Manga <span>reading orders</span></h1><p class="lede">Sequels, prequels, parts and spin-offs: what to read first, and what's optional.</p><ul class="grid">${ORDERS.map(o => { const m = BY[o.title]; return `<li><a href="${m.slug}/"><div class="cv">${art(m)}</div><b>${esc(m.title)}</b><small>${o.steps.length} entries</small></a></li>`; }).join('')}</ul>` }));
  urls.push(url);
  return { urls, map };
};
