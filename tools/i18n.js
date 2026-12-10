// Spanish (/es/) and Portuguese (/pt/) versions: a home page per language plus a page for every series.
// Text is built from each series' facts (genres, author, year, status, volumes, publisher), so every page is fully translated.
const T = {
  es: {
    lang: 'es', name: 'Español', home: 'Dónde leer manga legalmente', homeH: 'Cada manga, y <span>dónde leerlo</span> legalmente',
    homeLede: n => `${n} series seleccionadas, con enlaces a apps oficiales, editoriales y tiendas. Inkdex nunca aloja capítulos: así los autores cobran por su trabajo.`,
    homeDesc: n => `Guía gratuita de manga en español: ${n} series y dónde leer cada una de forma legal, gratis o de pago.`,
    title: t => `Dónde leer ${t} legalmente | Inkdex`, h1: t => `Dónde leer <span>${t}</span> legalmente`,
    desc: (m, g) => `${m.title} (${m.year}) de ${m.author}: dónde leerlo legalmente, cuántos tomos tiene y qué leer después. Manga de ${g}.`,
    intro: (m, g, pub) => `${m.title} es un manga de ${g} de ${m.author}, publicado por primera vez en ${m.year}${pub ? ' por ' + pub : ''}.`,
    done: v => v ? `La historia está completa en ${v} tomo${v === 1 ? '' : 's'}.` : 'La historia está completa.',
    ongoing: 'Todavía se sigue publicando, con nuevos capítulos en camino.', hiatus: 'La serie está en pausa por ahora.', unknown: '',
    by: 'De', since: 'Desde', vols: v => v + (v === 1 ? ' tomo' : ' tomos'), st: { Finished: 'Terminado', Ongoing: 'En publicación', Hiatus: 'En pausa' },
    official: 'Formas oficiales de leer', q: {
      where: t => `¿Dónde puedo leer ${t} legalmente?`, fin: t => `¿${t} está terminado?`, howMany: t => `¿Cuántos tomos tiene ${t}?`,
      next: t => `¿Qué leer después de ${t}?`, free: t => `¿Puedo leer ${t} gratis?`, lang: t => `¿Hay ${t} en español?`,
    },
    a: {
      where: (t, o) => o.length ? `Puedes leer ${t} legalmente en ${o}. También puedes comprar los tomos impresos o digitales en Amazon o BOOK☆WALKER, o pedirlos gratis en tu biblioteca con Libby o Hoopla.` : `${t} se vende en tomos impresos y digitales en tiendas como Amazon y BOOK☆WALKER. También puedes buscarlo en tu biblioteca.`,
      yes: 'Sí.', no: 'No.', paused: 'Todavía no: la serie está en pausa.', check: 'Consulta a la editorial oficial para ver su estado actual.',
      howMany: (t, v) => `${t} tiene ${v} tomo${v === 1 ? '' : 's'} en su edición original japonesa.`,
      next: (t, l) => `Si te gusta ${t}, prueba ${l}.`,
      free: 'La app oficial MANGA Plus de Shueisha ofrece capítulos gratis de muchas de sus series, a menudo el primero y los más recientes, y tiene versión en español. La disponibilidad depende de tu país.',
      lang: t => `Muchas series populares tienen edición en español de editoriales como Panini, Ivrea o Norma. Usa el botón "Buscar en español" para ver las ediciones disponibles en tu país.`,
    },
    findLocal: t => ({ n: 'Buscar en español', s: 'Ediciones en tu idioma', u: 'https://www.google.com/search?q=' + encodeURIComponent(t + ' manga en español comprar') }),
    sub: { 'Free official chapters': 'Capítulos oficiales gratis', 'Read & buy in English': 'Leer y comprar (en inglés)', 'English editions': 'Ediciones en inglés', 'Official Kodansha app': 'App oficial de Kodansha', 'Official app & books': 'App y libros oficiales', 'Free official episodes': 'Episodios oficiales gratis', 'Official episodes': 'Episodios oficiales', 'Legal reading options': 'Opciones legales', '100% free with a library card': 'Gratis con carné de biblioteca', 'Buy print & Kindle volumes': 'Tomos impresos y Kindle', 'Search on Crunchyroll': 'Buscar en Crunchyroll', 'Free trial: read manga digitally': 'Prueba gratis: manga digital', 'Digital volumes': 'Tomos digitales' },
    names: { 'Find official sources': 'Buscar fuentes oficiales', 'Watch the anime': 'Ver el anime' },
    qs: 'Preguntas frecuentes sobre', like: t => `Si te gusta ${t}`, all: 'Todas las series', english: 'Read this page in English', crumbHome: 'Inkdex en español',
    and: 'y', manga: 'manga', games: 'Juegos y herramientas (en inglés)', aff: 'Algunos enlaces de tiendas son de afiliado: si compras a través de ellos podemos ganar una comisión sin costo extra para ti.',
    genre: { Action: 'acción', Adventure: 'aventura', Comedy: 'comedia', Drama: 'drama', Fantasy: 'fantasía', Historical: 'historia', Horror: 'terror', Music: 'música', Mystery: 'misterio', Psychological: 'psicológico', Romance: 'romance', School: 'escolar', 'Sci-fi': 'ciencia ficción', 'Slice of life': 'recuentos de la vida', 'Slice of Life': 'recuentos de la vida', Sports: 'deportes', Supernatural: 'sobrenatural', Thriller: 'suspense', Mecha: 'mechas' },
  },
  pt: {
    lang: 'pt-BR', name: 'Português', home: 'Onde ler mangá legalmente', homeH: 'Todo mangá, e <span>onde ler</span> legalmente',
    homeLede: n => `${n} séries selecionadas, com links para apps oficiais, editoras e lojas. O Inkdex nunca hospeda capítulos: assim os autores recebem pelo seu trabalho.`,
    homeDesc: n => `Guia grátis de mangá em português: ${n} séries e onde ler cada uma de forma legal, grátis ou paga.`,
    title: t => `Onde ler ${t} legalmente | Inkdex`, h1: t => `Onde ler <span>${t}</span> legalmente`,
    desc: (m, g) => `${m.title} (${m.year}), de ${m.author}: onde ler legalmente, quantos volumes tem e o que ler depois. Mangá de ${g}.`,
    intro: (m, g, pub) => `${m.title} é um mangá de ${g} de ${m.author}, publicado pela primeira vez em ${m.year}${pub ? ' pela ' + pub : ''}.`,
    done: v => v ? `A história está completa em ${v} volume${v === 1 ? '' : 's'}.` : 'A história está completa.',
    ongoing: 'Ainda está sendo publicado, com novos capítulos a caminho.', hiatus: 'A série está em hiato no momento.', unknown: '',
    by: 'De', since: 'Desde', vols: v => v + (v === 1 ? ' volume' : ' volumes'), st: { Finished: 'Completo', Ongoing: 'Em publicação', Hiatus: 'Em hiato' },
    official: 'Formas oficiais de ler', q: {
      where: t => `Onde posso ler ${t} legalmente?`, fin: t => `${t} já terminou?`, howMany: t => `Quantos volumes ${t} tem?`,
      next: t => `O que ler depois de ${t}?`, free: t => `Posso ler ${t} de graça?`, lang: t => `Tem ${t} em português?`,
    },
    a: {
      where: (t, o) => o.length ? `Você pode ler ${t} legalmente no ${o}. Também pode comprar os volumes impressos ou digitais na Amazon ou na BOOK☆WALKER.` : `${t} é vendido em volumes impressos e digitais em lojas como Amazon e BOOK☆WALKER.`,
      yes: 'Sim.', no: 'Não.', paused: 'Ainda não: a série está em hiato.', check: 'Confira com a editora oficial a situação atual.',
      howMany: (t, v) => `${t} tem ${v} volume${v === 1 ? '' : 's'} na edição original japonesa.`,
      next: (t, l) => `Se você gosta de ${t}, experimente ${l}.`,
      free: 'O app oficial MANGA Plus, da Shueisha, oferece capítulos grátis de muitas séries, geralmente o primeiro e os mais recentes, e tem versão em português. A disponibilidade depende do seu país.',
      lang: t => `Muitas séries populares têm edição brasileira de editoras como Panini, JBC ou NewPOP. Use o botão "Buscar em português" para ver as edições disponíveis.`,
    },
    findLocal: t => ({ n: 'Buscar em português', s: 'Edições no seu idioma', u: 'https://www.google.com/search?q=' + encodeURIComponent(t + ' mangá em português comprar') }),
    sub: { 'Free official chapters': 'Capítulos oficiais grátis', 'Read & buy in English': 'Ler e comprar (em inglês)', 'English editions': 'Edições em inglês', 'Official Kodansha app': 'App oficial da Kodansha', 'Official app & books': 'App e livros oficiais', 'Free official episodes': 'Episódios oficiais grátis', 'Official episodes': 'Episódios oficiais', 'Legal reading options': 'Opções legais', '100% free with a library card': 'Grátis com cartão de biblioteca', 'Buy print & Kindle volumes': 'Volumes impressos e Kindle', 'Search on Crunchyroll': 'Buscar na Crunchyroll', 'Free trial: read manga digitally': 'Teste grátis: mangá digital', 'Digital volumes': 'Volumes digitais' },
    names: { 'Find official sources': 'Buscar fontes oficiais', 'Watch the anime': 'Assistir ao anime' },
    qs: 'Perguntas frequentes sobre', like: t => `Se você gosta de ${t}`, all: 'Todas as séries', english: 'Read this page in English', crumbHome: 'Inkdex em português',
    and: 'e', manga: 'mangá', games: 'Jogos e ferramentas (em inglês)', aff: 'Alguns links de lojas são de afiliado: se você comprar por eles, podemos ganhar uma comissão sem custo extra para você.',
    genre: { Action: 'ação', Adventure: 'aventura', Comedy: 'comédia', Drama: 'drama', Fantasy: 'fantasia', Historical: 'história', Horror: 'terror', Music: 'música', Mystery: 'mistério', Psychological: 'psicológico', Romance: 'romance', School: 'escolar', 'Sci-fi': 'ficção científica', 'Slice of life': 'slice of life', 'Slice of Life': 'slice of life', Sports: 'esportes', Supernatural: 'sobrenatural', Thriller: 'suspense', Mecha: 'mecha' },
  },
};
module.exports = ({ OFF, page, esc, SITE, PUBNAME, platforms, similar, art, write, path, root, readersOf }) => {
  const urls = [];
  const fs = require('fs');
  for (const k of Object.keys(T)) {
    const L = T[k], base = SITE + k + '/';
    const BL = JSON.parse(fs.readFileSync(path.join(root, 'data', 'blurbs-' + k + '.json'), 'utf8'));
    const miss = OFF.filter(m => !BL[m.slug]).map(m => m.slug); if (miss.length) console.warn(`i18n ${k}: no translated blurb for ${miss.join(', ')}`);
    const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + L.and + ' ' + a[a.length - 1];
    const gs = m => list(m.genres.slice(0, 3).map(g => L.genre[g] || g.toLowerCase()));
    const alt = s => ({ en: SITE + s, es: SITE + 'es/' + s, 'pt-BR': SITE + 'pt/' + s });
    const card = (m, rel) => `<li><a href="${rel}${k}/manga/${m.slug}/"><div class="cv">${art(m)}</div><b>${esc(m.title)}</b><small>${esc([m.year, L.genre[m.genres[0]] || m.genres[0]].filter(Boolean).join(' · '))}</small></a></li>`;
    // Language home
    {
      const rel = '../', body = `<p class="crumb"><a href="${rel}">Inkdex</a> / ${L.name}</p>
<h1 class="d">${L.homeH}</h1>
<p class="lede">${esc(L.homeLede(OFF.length))}</p>
<p class="lang-sw"><a href="${rel}" hreflang="en">English</a> · ${Object.keys(T).map(o => o === k ? `<b>${T[o].name}</b>` : `<a href="${rel}${o}/" hreflang="${T[o].lang}">${T[o].name}</a>`).join(' · ')}</p>
<ul class="grid">${[...OFF].sort((a, b) => readersOf(b) - readersOf(a)).map(m => card(m, rel)).join('')}</ul>
<h2 class="d">${L.games}</h2>
<ul class="links"><li><a href="${rel}daily/">🎯 Daily</a></li><li><a href="${rel}emoji/">😀 Emoji</a></li><li><a href="${rel}vote/">🗳️ Manga of the Month</a></li><li><a href="${rel}tier-list/">🏆 Tier list</a></li><li><a href="${rel}hero-quiz/">🦸 Hero quiz</a></li></ul>
<p class="note">${esc(L.aff)}</p>`;
      write(path.join(root, k, 'index.html'), page({ title: `${L.home} | Inkdex`, desc: L.homeDesc(OFF.length), url: base, rel, body, lang: L.lang, alternates: alt(''), jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Inkdex', url: base, inLanguage: L.lang }] }));
      urls.push(base);
    }
    for (const m of OFF) {
      const rel = '../../../', url = base + 'manga/' + m.slug + '/', pub = PUBNAME[m.pub] || '';
      const status = m.status === 'Finished' ? L.done(m.vols) : m.status === 'Ongoing' ? L.ongoing : m.status === 'Hiatus' ? L.hiatus : '';
      const plats = platforms(m).map(p => ({ ...p, n: L.names[p.n] || p.n, s: L.sub[p.s] || p.s }));
      plats.splice(plats.findIndex(p => p.cls !== 'red'), 0, { ...L.findLocal(m.title), cls: 'red', rel: 'noopener' });
      const official = platforms(m).filter(p => p.cls === 'red' && !/^Find|Libby|Hoopla/.test(p.n)).map(p => p.n);
      const sim = similar(m);
      const faqs = [[L.q.where(m.title), L.a.where(m.title, list(official))]];
      if (m.pub === 'shueisha') faqs.push([L.q.free(m.title), L.a.free]);
      faqs.push([L.q.fin(m.title), m.status === 'Finished' ? L.a.yes + ' ' + status : m.status === 'Ongoing' ? L.a.no + ' ' + status : m.status === 'Hiatus' ? L.a.paused : L.a.check]);
      if (m.vols && m.status === 'Finished') faqs.push([L.q.howMany(m.title), L.a.howMany(m.title, m.vols)]);
      faqs.push([L.q.lang(m.title), L.a.lang(m.title)]);
      faqs.push([L.q.next(m.title), L.a.next(m.title, list(sim.slice(0, 3).map(x => x.title)))]);
      const body = `<p class="crumb"><a href="${rel}">Inkdex</a> / <a href="${rel}${k}/">${L.crumbHome}</a> / ${esc(m.title)}</p>
<div class="hero"><div class="cover">${art(m)}</div><div>
<h1 class="d">${L.h1(esc(m.title))}</h1>
<ul class="facts">${[m.author && L.by + ' ' + m.author, m.year && L.since + ' ' + m.year, L.st[m.status], m.vols ? L.vols(m.vols) : '', pub].filter(Boolean).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
${BL[m.slug] ? `<p class="lede">${esc(BL[m.slug])}</p>` : ''}
<p>${esc(L.intro(m, gs(m), pub) + ' ' + status)}</p>
<p class="lang-sw"><a href="${rel}manga/${m.slug}/" hreflang="en">🇺🇸 ${L.english}</a> · ${Object.keys(T).filter(o => o !== k).map(o => `<a href="${rel}${o}/manga/${m.slug}/" hreflang="${T[o].lang}">${T[o].name}</a>`).join(' · ')}</p>
</div></div>
<div class="box"><h2 class="d" style="margin-top:0">${L.official}</h2><ul class="plats">${plats.map(p => `<li><a class="btn ${p.cls}" href="${esc(p.u)}" target="_blank" rel="${p.rel}"><span>${esc(p.n)}<small>${esc(p.s)}</small></span><span aria-hidden="true">→</span></a></li>`).join('')}</ul><p class="note">${esc(L.aff)}</p></div>
<h2 class="d">${L.qs} ${esc(m.title)}</h2>
${faqs.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
<h2 class="d">${esc(L.like(m.title))}</h2>
<ul class="grid">${sim.map(x => card(x, rel)).join('')}</ul>
<p><a href="${rel}${k}/">${L.all}</a></p>`;
      const jsonld = [
        { '@context': 'https://schema.org', '@type': 'BookSeries', name: m.title, inLanguage: L.lang, author: m.author.split(/,\s*/).map(n => ({ '@type': 'Person', name: n })), datePublished: String(m.year), url },
        { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: L.lang, mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      ];
      write(path.join(root, k, 'manga', m.slug, 'index.html'), page({ title: L.title(m.title), desc: (L.desc(m, gs(m)) + (BL[m.slug] ? ' ' + BL[m.slug] : '')).slice(0, 300), url, rel, body, jsonld, og: m.slug, lang: L.lang, alternates: alt('manga/' + m.slug + '/') }));
      urls.push(url);
    }
  }
  return urls;
};
module.exports.LANGS = Object.keys(T);
