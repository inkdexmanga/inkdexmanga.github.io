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

**To approve a submission:**
1. Open the issue and check it against the requirements on `/creators/`: original work, no AI art, All ages or Teen rating, at least 4 pages, readable quality.
2. Add the `approved` label, or close the issue with a short reason if it doesn't qualify.

The weekly update task picks up issues labeled `approved` and publishes them. For each one it:
1. Downloads the images to `community/<slug>/cover.*` and `community/<slug>/1/1.png`, `2.png`, and so on.
2. Adds an entry to `community/works.json`.
3. Runs `node tools/build-pages.js`, comments on the issue with the link, and closes it.

You can also ask Claude to add a submission right away.

**To remove a work:** delete its folder in `community/` and its entry in `works.json`, then rebuild.
