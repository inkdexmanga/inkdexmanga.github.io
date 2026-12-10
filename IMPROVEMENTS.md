# Inkdex improvement log

The nightly improvement task reads this first so it doesn't repeat work. Newest entries at the top.

## 2026-12-09 (AI + community)
- Studio AI story → manga: story + characters → script (Pollinations text API, falls back to splitting the story locally) → AI panel art (Pollinations image API, safe=true) → editable pages with captions, bubbles and SFX. AI art tool for single panels. Famous character/series names are refused. Projects made with AI are flagged so creators label them.
- Studio for beginners: first-visit start screen, tool tips, pinch zoom and two-finger pan, image import for tracing sketches, New button.
- Creator profile pages at /creators/<github-login>/, utterances comments under series and episodes, AI-assisted tags, About-you field. Rules now allow AI if labeled.
- NOTE: the AI was tested with a stand-in for Pollinations (the build container can't reach it). Check it works on the live site.

## 2026-12-09 (later)
- Inkdex Studio at /studio/ (tools/studio.js): in-browser comic maker. Manga page or vertical-strip format, panel layouts, pen with pressure, marker, screentone, fill, eraser, undo/redo, speech/thought/shout bubbles, captions and SFX, pages with thumbnails, autosave in IndexedDB, PNG export (900px wide) and a link to post on Creator Corner.
- Creator Corner reads like a webcomic app: Episodes with thumbnails, Subscribe and Like (saved in the reader's browser, no fake counts), read marks and Continue button, reading progress bar, hide-on-scroll episode bar, end-of-episode card, and a Your subscriptions row with NEW badges on /creators/.
- Coins now paid via Cash App; the owner grants them with `/coins 100` comments (tools/submission.js runGrant).
- Cash App tip button in every footer.

## 2026-12-09
- Catalog grew from 46 to 91 series (Bleach, JoJo, Sakamoto Days, Oshi no Ko, Kaiju No. 8, Your Lie in April and more), each with original cover art (23 new motifs, plus COVER_TINT colour overrides for reused ones).
- Tier list maker at /tier-list/: drag or tap covers into S–D tiers, download a PNG with an Inkdex footer, share a link that rebuilds the list. Trophy icon in the home nav.
- Standalone cover files in covers/<slug>.svg, written by build-pages.js.
- Share kit at /share/ (noindex, unlinked): 14 "start the manga at chapter X" slides, 10 "if you liked X" slides, 4 Pinterest pins, with captions. Made by tools/share-kit.js.

## Earlier
Anime-to-manga guides, manga-like pages, gift guide, new this season, reading tracker, continue reading, PWA, link preview images, Creator Corner with auto-checking bot and coins, weekly reader counts from Kitsu, privacy, terms, takedown pages.

## Idea backlog
- Studio: image import for tracing your own sketches, text-only "novel" format for writers, page templates.
- Creator Corner: comments via GitHub Discussions (giscus is free), creator profile pages.
- "Which manga character are you?" style personality quiz with a shareable result image (original art only).
- Daily manga pick / random manga button with a shareable result card.
- Reading order guides (e.g. JoJo parts, Fate-style multi-series), and "how long to read X" (chapters × average minutes).
- "Best manga for beginners / under 10 volumes / finished series" list pages.
- Manhwa hub page (Solo Leveling, Tower of God, ORV, Lookism…).
- Compare page: "X vs Y" for popular pairs.
- Tier list templates (e.g. "Shonen Jump only", "2020s hits") selectable from the maker.

- 2026-12-09: Daily `/boost` for creators (top of feeds for 24h, one per day). Idea: sell extra boosts for coins later.

- 2026-12-09: Save my data page (/my-data/): backup file incl. Studio comic, restore with merge, no-account transfer link, persistent storage request. Idea: optional Firebase sign-in sync (code exists, needs CONFIG.firebase).

- 2026-12-09: Daily guess-the-manga game (/daily/), 4 list pages (completed/short/ongoing/new), manga-like for all 91 series. Ideas: weekly Studio challenge, trending section, more daily game modes.

- 2026-12-09: My Inkdex shelf + badges + share card; weekly Studio challenge; Lighthouse pass (home DOM 12k->2k nodes via cover image files, non-blocking fonts, a11y 100 on all checked pages, darker brand red for contrast); hid empty ad slots; fixed stale "41 sample series" text.

## 2026-12-09: "Do all of that" batch
- Hero quiz (/hero-quiz/), Higher or Lower (/higher-lower/), daily emoji puzzle (/emoji/), with new My Inkdex badges (Hero, Streaker, Reviewer).
- Install app button (install.js): browser install prompt, plus Add to Home Screen steps on iPhone. Fixed the home nav overflowing on phones.
- Star ratings on every series page (saved in inkdex.ratings, shown on My Inkdex) and comments that load only when tapped.
- Manga of the Month (/vote/): votes are "[Vote] Title" issues counted by .github/workflows/votes.yml + tools/vote.js into data/votes/YYYY-MM.json.
- Spanish (/es/) and Portuguese (/pt/) home pages and a page for all 168 series, with hreflang links. Text comes from series facts in tools/i18n.js.
- Ideas next: translate blurbs into es/pt, a home banner for last month's winner, more emoji puzzles.

## Standing chores for the nightly task
- data/releases.json: add upcoming English volume dates ONLY with a source URL (publisher page or store listing). Never guess a date. Bump "checked".
- data/news.json: add news ONLY with a source URL, written in your own words (1-3 sentences). Never invent news.

## 2026-12-10: "All" batch
- /gift-finder/, /releases/ (sourced dates + box sets), /wrapped/ + 2027 reading goal on /me/, /taste-quiz/ (This or That), /leaderboard/ (scores.yml + tools/scores.js), 24 more anime guides, es/pt blurbs (data/blurbs-*.json), /news/ + news/feed.xml.

## 2026-12-10: biggest update
- /play/ hub for every feature + "Explore Inkdex" tiles on the home page (tools/play.js; add new features to GROUPS there). Nav: 🎮 Play.
- /advent/ (Dec 1-25 doors), /bingo/ (monthly seeded card), /roulette/, /reading-order/ (16 franchises, tools/reading-order.js), shelf links + taste match on /me/ (#s= hash).

## 2026-12-10: speed + SEO batch
- Home perf 53 → ~92: spotlight renders from local picks at boot (no wait on kitsu), preloaded LCP cover, content-visibility on offscreen sections, Google Fonts display=optional (fixes CLS), no blocking font CSS.
- Reading orders: 35 franchises now (steps take an optional 4th item: Amazon query, '' = no buy link).
- /vs/: 47 manga-vs-manga comparison pages from catalog data (tools/versus.js PAIRS); series pages show a ⚔️ Compare box.
- Footer + home guide chips + Play hub now link play, roulette, advent, bingo, reading orders, vs.
