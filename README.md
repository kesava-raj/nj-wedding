# Navin & Joy wedding invitation

Static HTML, CSS, and JavaScript wedding invitation. Requires Node.js (LTS).

## Local Development

Install packages (already present in `node_modules`, run if anything is missing):

```sh
npm install
```

Start the local dev server at `http://localhost:5173`:

```sh
npm run dev
```

> **Windows PowerShell note:** If `npm` fails with an execution policy error for `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.

## Edit

- `index.html` — invitation text, scriptures, venues, and schedule
- `css/style.css` — typography, handmade paper textures, animations, and layout
- `js/main.js` — gatefold seal reveal, gold foil scratch card, petals, countdown, and `.ics` calendar export
- `assets/cover-stationery.jpg` — flat-lay handmade alabaster ivory cotton paper with gold-leaf deckle edges, white roses & olive leaves
- `assets/church-plate.jpg` — full-bleed impressionist oil painting of Our Lady of Lourdes Church in morning light
- `assets/reception-plate.jpg` — full-bleed twilight oil painting of the reception courtyard veranda
- `assets/vows-still-life.jpg` — classical still-life oil painting of garden roses, jasmine, olive branches, gold cross, and wedding bands

Refresh the browser after saving. Fonts load from Google Fonts, so stay online.

## Build & Preview Production Output

```sh
npm run build
npm run preview
```

`npm run build` copies only the public site files (`index.html`, `css/`, `js/`, `assets/`) into `dist/` so configuration files are not exposed.

## Deploy to Vercel

Configuration is already set up in `vercel.json` and `.vercelignore`.

**Option 1 — GitHub (recommended):**
1. Push this folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Click **Deploy** (Vercel reads `vercel.json` automatically).

**Option 2 — Vercel CLI:**
```sh
npx vercel          # preview deployment
npx vercel --prod   # production deployment
```
