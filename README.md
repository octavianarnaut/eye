# Folio

Octavian's portfolio. Astro (static site) + optional Sanity for content.

## Run it locally (Mac)

You need **Node.js 22.23 or newer**. Check with `node -v`.
If it's older or missing: `brew install node@22`, or with nvm: `nvm install 22 && nvm use 22`.

```bash
git clone https://github.com/octavianarnaut/eye.git
cd eye
npm install
npm run dev
```

Open http://localhost:4321. The page reloads by itself when you save a file.

- **D** shows/hides the eye tuning panel (only in `npm run dev`, never in the built site).
- Stop the server with **Ctrl+C**.

No Sanity setup is needed for this. Without a project ID the site just skips Sanity content.

## Where things are

| Path | What it is |
|---|---|
| `src/pages/index.astro` | The home page. Edit text here. |
| `src/styles/global.css` | Site-wide CSS. Add your classes here. |
| `src/layouts/Base.astro` | The `<html>` shell every page uses (title, meta). |
| `src/components/EyeHeader.astro` | Puts the eye on the page: big header eye, corner eye, auto-open, tuner. |
| `eye-animation/` | The eye itself (`eye.js`, `eye.css`, `tuner.js`) and its standalone demos. The site imports these files directly, so changes here show up on the site. |
| `src/lib/sanity.ts` | Optional Sanity client and queries. |
| `studio/` | Optional Sanity Studio (the content editor). |

New page: add `src/pages/about.astro` and it's live at `/about`.

## The eye and the colors

- The eye starts closed (dark page) and opens by itself after 0.9 s (light page). Change or disable it in `index.astro`: `<EyeHeader autoOpen={0} />` keeps it closed until clicked.
- Clicking either eye toggles open/closed.
- Use `var(--eye-bg)` and `var(--eye-fg)` for colors so everything follows the inversion.
- Tuned the eye with the panel? Click **Copy JSON** and paste it over `DEFAULTS` in `eye-animation/eye.js`.

## Hidden elements

Anything with `data-reveal` only exists in one eye state. Hidden ones are `display: none`, so they take no space.

```html
<p data-reveal="open">Only when the eye is open (light page).</p>
<p data-reveal="closed">Only when the eye is closed (dark page).</p>
```

They flip at the same moment the colors swap. `<html>` also carries `data-eye="open"` or `data-eye="closed"`, so you can write your own CSS, e.g. `html[data-eye="open"] .thing { ... }`. In JS, listen for `document.addEventListener('eye:change', e => e.detail.open)`.

## Sanity (optional, later)

1. Copy `.env.example` to `.env` and set `PUBLIC_SANITY_PROJECT_ID` (from sanity.io/manage).
2. Copy `studio/.env.example` to `studio/.env` with the same project ID.
3. Install and start the Studio (first time only for install):
   ```bash
   npm --prefix studio install
   npm run studio
   ```
   It opens at http://localhost:3333. Add a Project there and it appears on the home page under "Work".

Schemas live in `studio/schemaTypes/` (`project`, `page`). `.env` files are git-ignored; never commit tokens.

## Build

```bash
npm run build     # writes the static site to dist/
npm run preview   # serves dist/ locally to check it
```

`dist/` is plain static files, so it deploys to Vercel, Netlify or Cloudflare Pages as-is. With Sanity, content is fetched at build time, so you rebuild to publish content changes (a webhook can do that later).
