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
  { title: 'One Piece', intro: 'One Piece is one long, ongoing series: just read from volume 1. Fans split it into sagas, so here they are in order to help you track where you are.', steps: [
    ['East Blue saga', 'Luffy sets out and gathers his first crewmates. Where everyone starts.', 'main', 'One Piece volume 1'],
    ['Alabasta saga', 'Into the Grand Line and a desert kingdom on the edge of civil war.', 'main', ''],
    ['Sky Island saga', 'An island in the clouds, and a story many fans grow to love on a reread.', 'main', ''],
    ['Water 7 saga', 'Shipwrights, a lost crewmate and one of the most famous arcs in manga.', 'main', ''],
    ['Thriller Bark saga', 'A haunted ship and a new crewmate.', 'main', ''],
    ['Summit War saga', 'The war that changes the whole world of One Piece.', 'main', ''],
    ['Fish-Man Island saga', 'After a time skip, the crew reunites and dives undersea.', 'main', ''],
    ['Dressrosa saga', 'A toy-filled kingdom with a dark secret.', 'main', ''],
    ['Whole Cake Island saga', 'A rescue mission into an Emperor\'s territory.', 'main', ''],
    ['Wano Country saga', 'A samurai land and a huge battle years in the making.', 'main', ''],
    ['Final Saga', 'The story heads toward its ending. This is where the weekly chapters are now.', 'main', 'One Piece box set'] ] },
  { title: 'Attack on Titan', intro: 'The main series is complete in 34 volumes. Spin-offs are optional; read them after the main story so nothing is spoiled.', steps: [
    ['Attack on Titan (34 volumes)', 'The complete main story.', 'main'],
    ['Attack on Titan: No Regrets', 'Levi\'s backstory. Best after the main series.', 'extra'],
    ['Attack on Titan: Lost Girls', 'Side stories about Annie and Mikasa.', 'extra'],
    ['Attack on Titan: Before the Fall', 'A prequel set long before the main story.', 'extra'],
    ['Attack on Titan: Junior High', 'A goofy comedy parody. Read it once you know the characters.', 'extra'] ] },
  { title: 'Hunter x Hunter', intro: 'Hunter x Hunter is one ongoing series, read from volume 1. It moves through clearly separate arcs, listed here in order. It goes on long breaks, so new volumes are rare.', steps: [
    ['Hunter Exam arc', 'Gon meets Killua, Kurapika and Leorio during the deadly Hunter Exam.', 'main', 'Hunter x Hunter volume 1'],
    ['Zoldyck Family arc', 'Gon goes to bring Killua home.', 'main', ''],
    ['Heavens Arena arc', 'A fighting tower, and the first lessons in Nen.', 'main', ''],
    ['Yorknew City arc', 'Kurapika\'s revenge against the Phantom Troupe.', 'main', ''],
    ['Greed Island arc', 'Trapped inside a dangerous video game.', 'main', ''],
    ['Chimera Ant arc', 'The darkest and most famous arc of the series.', 'main', ''],
    ['13th Hunter Chairman Election arc', 'A short arc about the election, and Killua\'s family.', 'main', ''],
    ['Succession Contest arc', 'A voyage to the Dark Continent and a war between princes. Ongoing.', 'main', 'Hunter x Hunter latest volume'] ] },
  { title: 'Berserk', intro: 'Berserk is one series: start at volume 1. After Kentaro Miura passed away in 2021, the story continued with Studio Gaga, supervised by his friend Kouji Mori.', steps: [
    ['Berserk (from volume 1)', 'Guts, the Black Swordsman. The Golden Age story starts a few volumes in and tells his past.', 'main'],
    ['Berserk Deluxe Edition', 'The same story in big hardcovers, three volumes per book. Pick this or the regular volumes, not both.', 'extra'],
    ['Berserk: The Prototype', 'Miura\'s early one-shot version of Berserk, printed in volume 14. A fun extra.', 'extra', ''] ] },
  { title: 'That Time I Got Reincarnated as a Slime', intro: 'The manga adapts Fuse\'s light novels. Read the main manga first; the spin-offs are lighter side stories.', steps: [
    ['That Time I Got Reincarnated as a Slime (main manga)', 'Rimuru\'s story, the one the anime follows.', 'main'],
    ['That Time I Got Reincarnated as a Slime (light novels)', 'The original source. It goes further than the manga.', 'extra', 'That Time I Got Reincarnated as a Slime light novel'],
    ['The Slime Diaries', 'Cozy everyday comedy in Tempest.', 'extra', 'The Slime Diaries'],
    ['Trinity in Tempest', 'Side stories about the residents of Tempest.', 'extra', 'Slime Trinity in Tempest'],
    ['The Ways of the Monster Nation', 'A spin-off about a new monster joining Tempest.', 'extra', 'Slime Ways of the Monster Nation'] ] },
  { title: 'Solo Leveling', intro: 'Solo Leveling started as a web novel by Chugong and became a hit webtoon. The story continues with a sequel about the next generation.', steps: [
    ['Solo Leveling (webtoon)', 'Sung Jinwoo, the weakest hunter, gets a system only he can see. Complete.', 'main'],
    ['Solo Leveling: Ragnarok', 'The sequel, following Jinwoo\'s son Suho.', 'main'],
    ['Solo Leveling (novel)', 'The original web novel, if you want the story in prose.', 'extra', 'Solo Leveling novel'] ] },
  { title: 'Detective Conan', intro: 'Detective Conan is published in English as Case Closed. It\'s one long ongoing series, mostly self-contained cases, so read in volume order.', steps: [
    ['Detective Conan / Case Closed (from volume 1)', 'Teen detective Shinichi is shrunk into a child and keeps solving cases as Conan.', 'main', 'Case Closed volume 1'],
    ['Detective Conan: Zero\'s Tea Time', 'A spin-off about Toru Amuro. Best once he has shown up in the main series.', 'extra'],
    ['Detective Conan: Wild Police Story', 'A spin-off about the police academy days of Amuro and his friends.', 'extra'] ] },
  { title: 'Yu-Gi-Oh!', intro: 'In English, VIZ released Kazuki Takahashi\'s original series in three parts with different names. It\'s one story: read them in this order.', steps: [
    ['Yu-Gi-Oh!', 'Yugi solves the Millennium Puzzle. Games of all kinds, before the card game takes over.', 'main'],
    ['Yu-Gi-Oh!: Duelist', 'The card game era: Duelist Kingdom and Battle City.', 'main'],
    ['Yu-Gi-Oh!: Millennium World', 'The final arc, into the Pharaoh\'s past.', 'main'],
    ['Yu-Gi-Oh! R', 'A side story by Akira Ito. Optional.', 'extra'] ] },
  { title: 'Initial D', intro: 'Initial D is complete. Shuichi Shigeno\'s follow-up is set in the same world years later.', steps: [
    ['Initial D (48 volumes)', 'Takumi and his tofu delivery Trueno on mountain passes.', 'main'],
    ['MF Ghost', 'The sequel, set in the future, with a new driver and familiar faces.', 'main'] ] },
  { title: 'Great Teacher Onizuka', intro: 'GTO is the middle of Tohru Fujisawa\'s Onizuka story. You can start with GTO, then go back for the prequels if you want more.', steps: [
    ['Bad Company', 'The earliest prequel: Onizuka and Ryuji as delinquents.', 'extra'],
    ['Shonan Junai Gumi', 'The prequel about Onizuka\'s biker days.', 'extra'],
    ['Great Teacher Onizuka', 'The main story: a former gang member becomes a teacher.', 'main'],
    ['GTO: 14 Days in Shonan', 'Takes place during GTO, while Onizuka is away from school.', 'main'],
    ['GTO: Paradise Lost', 'A later sequel.', 'extra'] ] },
  { title: 'Fist of the North Star', intro: 'The original is complete. A prequel tells the story of an earlier Hokuto Shinken master.', steps: [
    ['Fist of the North Star', 'Kenshiro in a post-apocalyptic wasteland.', 'main'],
    ['Fist of the Blue Sky', 'The prequel, set in 1930s Shanghai with an earlier Kenshiro.', 'extra'] ] },
  { title: 'Neon Genesis Evangelion', intro: 'Yoshiyuki Sadamoto\'s manga is a complete retelling of the story, with its own ending that differs from the anime.', steps: [
    ['Neon Genesis Evangelion (manga)', 'Shinji, the Evas and the Angels. Complete.', 'main'],
    ['The Shinji Ikari Raising Project', 'A light alternate-universe comedy spin-off.', 'extra', 'Shinji Ikari Raising Project'],
    ['Campus Apocalypse', 'An alternate-universe school action spin-off.', 'extra', 'Evangelion Campus Apocalypse'] ] },
  { title: 'Magi: The Labyrinth of Magic', intro: 'Magi is complete. A prequel tells the story of Sinbad, a big character in the main series.', steps: [
    ['Magi: The Labyrinth of Magic', 'Aladdin, Alibaba and the dungeons.', 'main'],
    ['Magi: Adventure of Sinbad', 'The prequel about young Sinbad. Best after you meet him in Magi.', 'extra'] ] },
  { title: 'Akame ga Kill!', intro: 'The main series is complete, and there\'s a prequel about Akame\'s past.', steps: [
    ['Akame ga Kill!', 'Tatsumi joins the assassins of Night Raid.', 'main'],
    ['Akame ga Kill! Zero', 'The prequel, about Akame before Night Raid. Best read after the main story.', 'extra'] ] },
  { title: 'Hellsing', intro: 'Kohta Hirano\'s Hellsing is complete. A short prequel goes back to World War II.', steps: [
    ['Hellsing', 'Alucard and the Hellsing Organization.', 'main'],
    ['Hellsing: The Dawn', 'A short prequel set during World War II.', 'extra'] ] },
  { title: 'Soul Eater', intro: 'Soul Eater is complete. There is one spin-off at the same school.', steps: [
    ['Soul Eater', 'Maka and Soul at the Death Weapon Meister Academy.', 'main'],
    ['Soul Eater Not!', 'A lighter spin-off with new students at the academy.', 'extra'] ] },
  { title: 'Tokyo Revengers', intro: 'Tokyo Revengers is complete. A spin-off tells one character\'s story.', steps: [
    ['Tokyo Revengers', 'Takemichi travels back in time to save his ex-girlfriend.', 'main'],
    ['Tokyo Revengers: Letter from Keisuke Baji', 'A spin-off about Baji, best after the main series.', 'extra'] ] },
  { title: 'Mushoku Tensei: Jobless Reincarnation', intro: 'The manga adapts Rifujin na Magonote\'s light novels. Read the main manga; the spin-off follows a fan favorite.', steps: [
    ['Mushoku Tensei: Jobless Reincarnation (manga)', 'Rudeus\'s new life in a world of magic.', 'main'],
    ['Mushoku Tensei: Roxy Gets Serious', 'A spin-off about Rudeus\'s teacher Roxy.', 'extra', 'Mushoku Tensei Roxy Gets Serious'],
    ['Mushoku Tensei (light novels)', 'The original source. Complete, and goes further than the manga.', 'extra', 'Mushoku Tensei light novel'] ] },
  { title: 'Lone Wolf and Cub', intro: 'Lone Wolf and Cub is complete in 28 volumes. Kazuo Koike later wrote a sequel.', steps: [
    ['Lone Wolf and Cub (28 volumes)', 'A disgraced executioner and his son on the road of vengeance.', 'main'],
    ['New Lone Wolf and Cub', 'The sequel, picking up after the original ending.', 'main'] ] },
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
<ol class="ro2">${o.steps.map(([s, note, kind, q]) => `<li class="${kind}"><span class="tag">${kind === 'main' ? 'Main story' : 'Optional'}</span><h2 class="d">${esc(s)}</h2><p>${esc(note)}</p>${q === '' ? '' : `<a class="buy" href="${amz(q || s.replace(/\s*\(.*?\)/g, '').replace(/^Part \d+:\s*/, m.title + ' '))}" target="_blank" rel="sponsored noopener">Find it on Amazon →</a>`}</li>`).join('')}</ol>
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
