# BUILD_LOG — Solana Long-Tail Radar v1

Built: **5 Dec 2026** (inside the 1–15 Dec build window). Local build only —
no GitHub repo created, nothing deployed, nothing submitted.

## What was built

Zero-dependency Node + static dashboard:

- `src/scoring.js` — shared scoring engine (Node + browser): Launchpad
  Survival Score (5 documented components, 0–100), Narrative Rotation
  (categories ≥ $100M, size-weighted 24h momentum), deterministic Daily
  Recap generator. `public/scoring.js` is a byte copy for static serving.
- `scripts/fetch-snapshot.mjs` — fetches all endpoints with ~7s spacing and
  429 retry; reads `COINGECKO_API_KEY` from env/`.env` if present (none was
  used for v1); writes `data/snapshot.json` with `fetched_at` + per-endpoint status.
- `scripts/serve.mjs` — tiny static server (`public/` + `/data/`), port 4173.
- `scripts/verify.mjs` — pipeline test: snapshot → scoring → all 3 panels.
- `public/` — dashboard (index.html, app.js, styles.css, config.js).
  Strategy: render bundled snapshot immediately (labelled with fetch time),
  then attempt live CoinGecko refresh; on rate-limit it keeps the snapshot
  and says so in the status line.
- `.env.example`, `package.json`, `.gitignore`, `README.md`.

## Endpoints verified against the live public API (5 Dec 2026, keyless)

All returned **HTTP 200** in a manual probe and again via the fetcher:

| Endpoint | Result |
|---|---|
| `/ping` | 200 |
| `/global` | 200 |
| `/search/trending` | 200 |
| `/coins/categories/list` | 200 (confirmed `solana-ecosystem`, `solana-meme-coins`, `pump-fun` category IDs) |
| `/coins/categories` | 200 — 783 categories |
| `/coins/markets?category=solana-ecosystem` (per_page=100) | 200 — 100 tokens |
| `/coins/markets?category=pump-fun` (per_page=100) | 200 — 100 tokens |
| `/coins/markets?category=solana-meme-coins` (per_page=50) | 200 — 50 tokens |

Snapshot: `data/snapshot.json`, fetched_at **2026-12-05T00:33:14Z**, ~880 KB.

## Test evidence

1. `node scripts/fetch-snapshot.mjs` — all 6 jobs HTTP 200 (see table).
2. `node scripts/verify.mjs` — **PASSED**. Highlights:
   - 100 Pump.fun tokens scored, all within 0–100. Top: Comedian (BAN) 76
     "Established survivor", NEET 73, Zerebro 72; only 3/100 scored 70+.
   - Narrative rotation ranked 194 categories ≥ $100M.
   - Daily recap generated 5 paragraphs from real data (global mcap $1.69T,
     BTC dominance 53.6%, SOL 1.99% at snapshot time).
3. Static server test — `GET /`, `/app.js`, `/scoring.js`, `/styles.css`,
   `/config.js`, `/data/snapshot.json` all HTTP 200. (A path bug in
   serve.mjs for `/data/` was found by this test and fixed.)
4. DOM render test (Node DOM shim executing the real `public/app.js` with
   live fetch forced to fail) — **PASSED**: status line shows snapshot +
   "live refresh rate-limited" fallback, recap rendered, exactly 30 survival
   rows rendered, inflow/outflow lists and trending chips populated.
   This proves the fallback path a judge would hit under rate limits.

## Fixes made during the build

- verify.mjs initially loaded scoring.js via CommonJS `require` (failed:
  package is ESM) → switched to dynamic `import` + `globalThis.LongTailScoring`.
- Narrative rotation initially ranked all 783 categories; a micro category
  ("Privacy Browser", +2,632%/24h) swamped the signal → added ≥ $100M filter.
- serve.mjs `/data/` path resolution bug → fixed and re-tested.

## Blockers / open items

- ~~**Analyst API key not yet arrived**~~ — resolved, see the Pro key
  update below (5 Dec 2026).
- No headless browser available in this VM, so no screenshot was taken;
  rendering was verified via the DOM-shim execution of the real app.js
  plus HTTP checks of every asset.
- Market backdrop in the snapshot is a sharp down day (global mcap −14.3%/24h
  per CoinGecko) — real data, not a bug; recap reflects it.
- TODO (later, with Ren): GitHub repo, public deployment, 2–3 min demo video,
  final submission before 15 Dec 2026. Prepared (not executed) in
  `SUBMISSION_PLAN.md`.

---

## Update — CoinGecko Analyst (Pro) key integrated, 5 Dec 2026

The hackathon Analyst key arrived by email and is stored ONLY in the local
`.env` (chmod 600, gitignored). Its value appears in no other file, log, or
report.

**Key facts (verified by direct API tests):**

- The Analyst key is a **Pro key**: it works only against
  `https://pro-api.coingecko.com/api/v3` with the `x-cg-pro-api-key` header.
  `/key` reports the plan limits: **500 requests/minute, 500,000 monthly
  call credits**; access ends 31 Dec 2026.
- Sent as `x-cg-demo-api-key` to the public API it returns **HTTP 400** —
  the v1 fetcher did exactly that and has been fixed.

**Changes made:**

- `scripts/fetch-snapshot.mjs` — with `COINGECKO_API_KEY` present it now
  uses the Pro base + `x-cg-pro-api-key` header and ~1s spacing; without a
  key it keeps the previous keyless public-API behavior (~7s spacing).
  Snapshot metadata records `source`, `key_used` (boolean) and `plan`
  (`pro`/`public`) — never the key.
- `public/config.js` — rewritten: contains **no key** and no key field;
  carries a comment documenting the server-side-key design and the
  hackathon rule *"Keep your API key private and out of public
  repositories."*
- `public/app.js` — live refresh no longer sends any key header; it is
  keyless-public-API only. The bundled snapshot is the primary data path.
- `public/index.html` footer, `README.md`, `.env.example` — updated to
  document the Pro base/header and the server-side-key architecture.

**Fresh snapshot via the Pro key:**

- `data/snapshot.json` fetched_at **2026-12-05T01:13:52Z**, source
  `https://pro-api.coingecko.com/api/v3`, plan `pro`.
- All 6 jobs HTTP 200: `/global` 1, `/search/trending` 1,
  `/coins/categories` 783, `solana-ecosystem` 100, `pump-fun` 100,
  `solana-meme-coins` 50. Full fetch took ~10s (vs ~50s keyless).
- Grep confirms the snapshot and every committable file contain no key
  material and no `x-cg-pro-api-key` header value.

**Tests after the change (all passed):**

1. `node scripts/verify.mjs` — **PASSED**: 100 Pump.fun tokens scored in
   0–100 (top: NEET 73, Zerebro 72, Comedian 71; 3/100 at 70+); 193
   narrative categories ranked; 5-paragraph daily recap generated.
2. DOM-shim render check (real `public/app.js`, live fetch forced to fail)
   — **PASSED**: 30 survival rows, 5 recap paragraphs, inflow/outflow and
   trending chips rendered; status line shows the snapshot fallback with
   the new timestamp; plus a new assertion that the runtime config exposes
   no API-key field.
3. Static server re-test — `/`, `/app.js`, `/config.js`, `/scoring.js`,
   `/data/snapshot.json` all HTTP 200; served `config.js` contains no key
   header string.

---

## 5 Dec 2026 — GitHub Pages restructure + first commit (local)

Ren approved creating the public repo and deploying the live demo.
Hosting decision: **GitHub Pages project site** —
https://argian-wirawans06.github.io/solana-long-tail-radar/

**Restructure (one canonical layout):**

- `public/*` moved to the **repo root**: `index.html`, `app.js`,
  `styles.css`, `config.js`, `scoring.js`. The root is now the static site
  root; `public/` no longer exists, so there is nothing to drift.
  `src/scoring.js` stays the canonical Node-side source; root `scoring.js`
  is its byte-identical served copy (verified with `diff`).
- `app.js`: snapshot path `'../data/snapshot.json'` → `'./data/snapshot.json'`
  so it resolves correctly under the Pages subpath
  (`/solana-long-tail-radar/data/snapshot.json`).
- `scripts/serve.mjs`: now serves the repo root (Pages layout) instead of
  `public/` + `/data/`, and refuses dotfiles (see test 3 below).
- Added `.nojekyll`. README gained the live-demo URL and layout note.

**Security sweep (before commit):**

- `.env` (contains the CoinGecko Pro key) is listed in `.gitignore` and
  `git status` does not list it — it is not tracked.
- Exact-key grep over the whole tree (excluding `.env`): **0 matches**;
  exact-key grep inside `data/snapshot.json`: **0 matches** — the snapshot
  carries only `key_used: true` / `plan: "pro"` metadata, never the key.
- Generic `CG-` grep outside `.env`/snapshot: only hit is the sweep
  instruction text in `SUBMISSION_PLAN.md`, not key material.

**Tests on the restructured layout (all passed):**

1. `node scripts/verify.mjs` — **PASSED**: snapshot 2026-12-05T01:13:52Z,
   all 6 endpoints ok, 100 survival rows scored in 0–100, 193 narrative
   categories ranked, 5-paragraph recap.
2. DOM render check (real root `app.js`/`scoring.js`/`config.js` executed
   against a DOM shim, live fetch forced to fail) — **PASSED**: exactly 30
   survival rows, 5 recap paragraphs, 6 inflow + 6 outflow items, 10
   trending chips, snapshot-fallback status line, and an assertion that the
   runtime config exposes no API key.
3. Pages-subpath serve test — the repo was served under
   `/solana-long-tail-radar/` (symlink into a parent dir, plain static
   server): `/`, `app.js`, `styles.css`, `config.js`, `scoring.js` and
   `data/snapshot.json` all HTTP 200. Local `serve.mjs` re-test: all site
   files 200; `/.env` and `/.gitignore` now 404 (dotfile guard added after
   the first pass showed the dev server would serve `.env` from the root
   layout — `.env` is gitignored so Pages could never see it, but the dev
   server should not serve it either).

**Git:** repo initialised locally, repo-local identity
`argian-wirawans06 <argianwirawans06@gmail.com>` (global config untouched),
remote `origin` = `git@github.com:argian-wirawans06/solana-long-tail-radar.git`,
first commit created. **Not pushed, Pages not enabled yet** — pending the
SSH key being added to the GitHub account (parallel browser task).

## 2026-12-05 — Pushed, Pages live, demo verified, URL typo fix

- Repo pushed to GitHub: first commit `32465d8` ("Solana Long-Tail Radar —
  CoinGecko API analytics dashboard (Superteam Long Tail Track A)") is on
  `origin/main` at https://github.com/argian-wirawans06/solana-long-tail-radar
- GitHub Pages enabled (branch `main`, root) and the live demo verified in a
  real browser at https://argian-wirawans06.github.io/solana-long-tail-radar/ :
  the dashboard renders all panels, the status line updates to LIVE CoinGecko
  data, and `data/snapshot.json` loads (snapshot source: pro-api.coingecko.com).
- URL typo fix (same day): several files carried the non-hyphen GitHub
  username `argianwirawans06` in the github.io / github.com URLs — that host
  returns 404. Ren's GitHub username is hyphenated: `argian-wirawans06`.
  Fixed in README.md, BUILD_LOG.md, SUBMISSION_PLAN.md (4 occurrences).
  The email argianwirawans06@gmail.com and the Superteam profile URL
  (superteam.fun/earn/t/argianwirawans06) have NO hyphen and were left as-is.
