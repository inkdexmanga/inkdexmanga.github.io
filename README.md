# Inkdex: launch and money checklist

## 1. Put your IDs in (top of the script in index.html)
- `amazonTag`: sign up at affiliate-program.amazon.com, then paste your tracking ID (looks like `name-20`).
- `bookwalkerRef`: optional, if you join BookWalker's affiliate program.

## 2. Host it (free)
Upload `index.html` to Netlify, Cloudflare Pages, Vercel or GitHub Pages, then connect a domain (about $10 a year).
On a real host the page loads the live Kitsu catalog with real covers automatically.
Before you run ads, read Kitsu's API terms (kitsu.app) and confirm that commercial use is allowed. If it isn't, ask them for permission or switch to another source.

## 3. Turn on ads
Replace the three `<div class="ad">` placeholders with your ad code. Start with Google AdSense. At about 10k visits a month, apply to Ezoic; at 50k, apply to Mediavine or Raptive, which pay far more per visit.

## 4. Get traffic (this is where the money is)
- Search engines index separate pages best. Next step: generate one static page per title
  (e.g. `/manga/frieren/`) with its own title, description and "where to read" links. I can build this generator.
- Write list pages people search for: "manga like Chainsaw Man", "best romance manga 2026",
  "where to read Frieren legally".
- Post short clips and rankings on TikTok, Instagram and YouTube Shorts that link back to the site.

## 5. Stay legal
- Never host chapters or scans. Link only to official sources.
- Keep the affiliate disclosure in the footer (required by Amazon and the FTC).
- Add a privacy policy and cookie consent before you turn on ads (required for AdSense and in the EU).

## Search pages (free traffic)
`node tools/build-pages.js` rebuilds one page per series (`manga/<name>/`), one page per genre (`genre/<name>/`),
an A–Z index, `sitemap.xml` and `robots.txt` from the catalog in index.html. Run it after changing the catalog or your Amazon ID.

## Google accounts (optional, free)
Sign-in uses Firebase. Create a Firebase project, add a Web app, enable Google sign-in and Cloud Firestore,
add `inkdexmanga.github.io` under Authentication → Settings → Authorized domains, then paste the web app
config into `firebase:` in CONFIG at the top of the script in index.html. Firestore rules:

    rules_version = '2';
    service cloud.firestore {
      match /databases/{db}/documents {
        match /users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }
      }
    }

## Creator Corner (user-submitted manga)

Readers can post their own original manga at `/creators/`. There is no server: submissions arrive as GitHub issues through the form in `.github/ISSUE_TEMPLATE/submit-manga.yml`.

**Automatic bot** (`.github/workflows/creator-corner.yml` running `tools/submission.js`, free on GitHub Actions):
- **New or edited submission:** the bot checks the form fields, that there's a cover plus at least 4 pages, and that every image is a real PNG, JPG or WebP at least 800px wide. It replies with a checklist and labels the issue `checks-passed` or `needs-changes`.
- **You add the `approved` label:** the bot checks again, saves the images to `community/<slug>/`, adds the work to `community/works.json`, rebuilds the pages, pushes to main, comments the live link and closes the issue. A submission with the same title from the same GitHub account becomes the next chapter.

**Your only job:** open submissions labeled `checks-passed`, look at the art (original, no AI, fits the rating), and add `approved`. Close any that break the rules, with a short reason.

**To remove a work:** delete its folder in `community/` and its entry in `works.json`, then rebuild.

## Coins (paid publishing)

Each GitHub account's first Creator Corner publish is free. After that, each new series or chapter costs `publishCost` coins (see `community/coins-config.json`). Coins are spent only when a work goes live. Spending is recorded in `community/ledger.json`. Your own account always posts free.

**How it works now (Cash App, no extra setup):**
1. `community/coins-config.json` has `"cashapp": "$ToshiRoshi"` and a Cash App link for each pack ($1.99, $4.99, $9.99).
2. When a creator runs out of coins, the bot shows them the pay links and asks them to put their GitHub username in the Cash App note, then comment **paid** on their submission.
3. When the payment shows up in your Cash App, comment on their submission: `/coins 100` (or 300 / 700 to match what they paid). To give coins to someone else, use `/coins @username 100`. To take coins back, use a negative number.
4. The bot adds the coins, replies with their balance and re-checks the submission right away.

Only the repo owner's `/coins` comments work.

**Switching to Stripe instead (automatic, but more setup; Stripe takes about 2.9% + 30¢ per sale):**
1. Create a Stripe account at stripe.com (18+). For payouts, use the routing and account numbers from Cash App.
2. Create a **Payment Link** for each pack with a required custom text field "GitHub username".
3. Set `"cashapp": ""` and paste the Payment Link URLs into `url` in `community/coins-config.json`.
4. Create a restricted Stripe key with **Checkout Sessions: Read** only and save it as the `STRIPE_KEY` Actions secret.

If every `url` is empty, posting stays free and the site says so.

## Comments
Comments under Creator Corner series and episodes use [utterances](https://utteranc.es), which stores them as GitHub issues labeled `comments`. One-time setup: install the free utterances app on this repository at https://github.com/apps/utterances. Readers need a GitHub account to comment. Delete an issue to remove a comment thread.

## Inkdex Studio and AI
`/studio/` (built by `tools/studio.js`) is a comic maker that runs in the browser and saves to IndexedDB. Its AI features call Pollinations.ai (free, no key) straight from the visitor's browser: `text.pollinations.ai/openai` writes the script and `image.pollinations.ai` draws the panels. If the writer fails, the story is split into panels locally.

## Reader counts

`tools/readers.js` (run every Tuesday by `.github/workflows/readers.yml`) fetches each series' reader count from MyAnimeList (Jikan) or, when that is unreachable, Kitsu. It saves the counts to `data/readers.json` and rebuilds the pages. Cards show "1.2M readers", and detail pages show the full number with a link to the source.

## Guides, previews and extras

- **Anime-to-manga guides** (`/anime-to-manga/`) come from `data/anime-guide.json`: where each anime stops and which chapter to start. Update it when new seasons air (the Monday task does this).
- **New this season** (`/new/`) comes from `data/new.json`.
- **Manga like X** (`/manga-like/`) pages are generated for series with 9,000+ readers.
- **Gift guide** (`/gifts/`) is defined in `GIFTS` in `tools/build-pages.js`. The home page banner sits between `<!--seasonal-->` markers in `index.html`; remove it after the holidays.
- **Link previews**: `node tools/og-images.js` draws `og/<slug>.jpg` for new series (needs Playwright). Use `--all` to redraw everything.
- **Installable app**: `manifest.webmanifest`, `sw.js` and `icons/`.
- **Optional settings** in `CONFIG` (top of `index.html`): `goatcounter` (free visitor stats), `kofi` (tip link), `crunchyrollRef` (Crunchyroll affiliate link prefix). Rebuild after changing them.
- **Policies**: `/privacy/`, `/terms/` and `/takedown/` are generated by `tools/build-pages.js`.

## Boosts
Creators comment `/boost` on their own (published) submission issue. The series goes to the top of
Creator Corner, their profile and the home page with a 🚀 Boosted badge for 24 hours. One boost per
creator per day, free. The owner can boost anything with no limit. Stored as `boostedAt` in
`community/works.json` and `lastBoost` in `community/ledger.json`. Pages hide expired boosts in the
browser, so they drop off on time even without a rebuild.

## Trailers
`data/trailers.json` maps a series title to a YouTube video ID, e.g. `"Frieren: Beyond Journey's End": "abcdEFGhijk"`.
Only use videos from official channels (Crunchyroll, Netflix, Aniplex, TOHO, the studio). Series with an ID get an embedded
player on their page; the rest get a "Watch the official trailer" button that opens a YouTube search.

## Manga of the Month
Visitors vote at /vote/. A vote opens a GitHub issue titled `[Vote] <series>`; the votes workflow checks the account (14+ days old), records one vote per account per month in `data/votes/YYYY-MM.json`, rebuilds the site and closes the issue.

## Languages
`tools/i18n.js` builds /es/ and /pt/ versions of the home page and every series page. Add strings there to change the wording.

## Comments
Series pages and Creator Corner use utterances. Install the free utterances GitHub app on this repo (https://github.com/apps/utterances) so comments can be posted.
