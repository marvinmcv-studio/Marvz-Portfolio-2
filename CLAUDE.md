# Marvz Studio site: notes for Claude

## Deploying: always ship to Cloudflare, on autopilot
The owner wants every finished change live on Cloudflare without being asked.

- Hosting: Cloudflare Pages project `marvz-portfolio-2` (marvzstudio.com, marvzstudio.co.uk, www.marvzstudio.com), connected to this GitHub repo. No build step.
- **Production branch: `claude/gallant-ramanujan-83g9dq`.** A push or merge there deploys to marvzstudio.com automatically.
- Every other branch gets an automatic preview build (`<hash>.marvz-portfolio-2.pages.dev`).
- Routine: work on a branch, run the tests, push, open a PR into `claude/gallant-ramanujan-83g9dq` and merge it, then confirm the production deployment reached `deploy:success` (Cloudflare API: `/accounts/{id}/pages/projects/marvz-portfolio-2/deployments`).
- D1 database `DB` (id `ef5a361e-fae4-4ae4-8c99-b6e8f929a7c3`): migrations in `migrations/` are additive. Apply new ones before merging code that needs them.

## Before shipping
```bash
python3 -m http.server 4173 &
node tests/home.e2e.js                   # home page, Terms, /projects/ canvas, 5 devices
node tests/marvin.e2e.js                 # /marvin/ site, 6 devices
node tests/e2e.js                        # /projects/ canvas and case studies
node tests/marvin.functions.test.mjs     # /api/book, /api/assistant
node tests/functions.test.mjs            # /api/lead, /api/speed
BASE_URL=https://marvzstudio.com node tests/marvin.e2e.js   # after deploy (bookings and AI are stubbed)
```

## Content
- `/` is the home page (`index.html`, `assets/home/`): the squishy Marvin (`squish.js`), the services playground (`playground.js`, Matter.js in `assets/vendor/`) and the motion lab. Shared effects in `assets/fx/`: jumping-letter titles (`jump.js`, opt in with `data-jump` or `data-jump-auto` on `<body>`), the 4-step WhatsApp funnel (`wa-funnel.js`, drop in `<div data-wa-funnel>`) and tilt cards (`tilt.js`).
- The drag-around project canvas lives at `/projects/` (`projects/index.html`, `app.js`, `content.js`). `scripts/seo.js` and the admin write `projects/index.html`.
- `/terms/` holds the concept-work disclaimer. Keep it in sync with the footer note.
- `/marvin/` pages are generated: edit `marvin/kb.js`, then run `node scripts/marvin-site.js` and `node scripts/seo.js`.
- Copy style: direct, outcome-first, Hormozi value equation (see `docs/pricing-research.md`).
