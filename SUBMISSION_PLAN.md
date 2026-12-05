# SUBMISSION PLAN — Solana Long-Tail Radar (Track A)

**Status update (5 Dec 2026, later):** Ren approved execution. The repo
was restructured so the **repo root is the static site root** and the demo
will be hosted on **GitHub Pages** at
https://argian-wirawans06.github.io/solana-long-tail-radar/ — this supersedes
the Netlify/`dist/` layout sketched below (kept for history). References to
`public/` below now mean the repo-root site files. Local prep (restructure,
security sweep, first commit) is done; push + Pages enablement happen once
the SSH key is on the GitHub account.

Hackathon: Superteam Earn — Long Tail: a CoinGecko API Hackathon on Solana
Track: **A — Analytics, Data & Media**
Deadline: **15 Dec 2026, 23:59 UTC** (16 Dec 06:59 WIB) · Results: 22 Dec
Cash prizes (Track A): 1st $3,000 · 2nd $2,000 · 3rd $1,250 USDC
Submission needs: public GitHub repo + live demo link + 2–3 min demo video.

---

## Step 0 — Pre-flight (local, before anything goes public)

1. Refresh the snapshot with the Pro key so the demo shows a fresh
   timestamp: `node scripts/fetch-snapshot.mjs`
2. `node scripts/verify.mjs` must print `VERIFY PASSED`.
3. **Key-leak check (mandatory before any push):**
   - `.env` is gitignored (already in `.gitignore`) — confirm
     `git status` does not list `.env`.
   - Grep the whole repo for the key value and for `CG-` — zero hits
     allowed outside `.env` itself.
   - `public/config.js` must contain no key (by design it never does).
4. Sanity-run the dashboard locally (`node scripts/serve.mjs`,
   http://localhost:4173) and eyeball all 3 panels.

## Step 1 — Public GitHub repo (NOT executed)

- Owner: **argian-wirawans06** · Repo name: **solana-long-tail-radar** · Public
- Create empty repo (no auto README), then locally:
  `git init && git add . && git commit && git remote add origin … && git push`
  (`.env` stays out via `.gitignore` — verify with `git status` before push.)
- Repo contents: everything currently in `~/workspace/long-tail-analytics/`
  except `.env` — README (methodology), `src/`, `public/`, `scripts/`,
  `data/snapshot.json`, `BUILD_LOG.md`, this plan.
- Repo About: website = the live demo URL (Step 2), topics:
  `solana`, `coingecko`, `analytics`, `dashboard`, `hackathon`.
- After push: re-run the Step 0.3 grep against the pushed tree (paranoia
  pass) and open the repo in a private window to confirm it renders.

## Step 2 — Live demo deploy (NOT executed)

The app is fully static. One structural fact drives the choice:
`public/app.js` loads the snapshot from `../data/snapshot.json`, i.e. the
page and a sibling `data/` folder must sit at the **site root** — exactly
the layout `scripts/serve.mjs` provides locally.

Build a `dist/` folder (same for every host):

```
mkdir dist
cp public/* dist/
mkdir dist/data && cp data/snapshot.json dist/data/
```

Options, ranked:

1. **Netlify or Cloudflare Pages (recommended)** — publish `dist/` at the
   domain root (drag-and-drop deploy works). `../data/snapshot.json`
   resolves to `/data/snapshot.json` → served from `dist/data/`. Zero code
   changes. Free tier is enough.
2. **GitHub Pages** — works, but a project site lives under
   `/solana-long-tail-radar/`, where `../data/…` would escape the project
   path and 404. Fix at deploy time only: in the *deployed copy* of
   `app.js`, change `'../data/snapshot.json'` to `'./data/snapshot.json'`
   (data folder already inside `dist/`). Do NOT change this in the source
   tree — local serving depends on the current path.
3. **Vercel** — same as option 1 (root-served `dist/`), equally fine.

Post-deploy checks: open the demo URL in a private window; status line
must show the snapshot timestamp (or LIVE after refresh); all 3 panels
populated; no console errors; page works on a phone-width viewport.

## Step 3 — Demo video, 2–3 minutes (NOT recorded)

Screen-record the **live demo** (or localhost if deploy lags). Never show
`.env`, the key, or a terminal containing either. Outline (~2:30):

| Time | Beat |
|---|---|
| 0:00–0:20 | Hook: "Most Solana launchpad tokens die in weeks. This radar scores which ones show survival fingerprints — live, from CoinGecko data." Show the dashboard hero + status line. |
| 0:20–1:05 | **Panel 1 — Launchpad Survival Score.** Scroll the Pump.fun table; click/hover a high and a low scorer; narrate the 5 components (liquidity activity, market-cap maturity, track record, momentum stability, resilience) and the verdict bands. |
| 1:05–1:40 | **Panel 2 — Narrative Rotation.** Show inflow vs outflow category lists; one sentence on the ≥$100M filter and why micro categories are excluded. |
| 1:40–2:05 | **Panel 3 — Daily Recap.** Read 2 recap lines aloud; point out it is generated deterministically from the same data. Show trending chips. |
| 2:05–2:30 | **CoinGecko API usage (required evidence).** Show `scripts/fetch-snapshot.mjs` running (terminal output with endpoint 200s — no env visible), the snapshot's `fetched_at` + Pro source line, and the endpoint list in the README. State the key stays server-side and out of the repo. Close with project name + track. |

Upload as unlisted/public YouTube (or the host Superteam accepts) and keep
the link for Step 4.

## Step 4 — Superteam Earn submission (NOT executed)

Listing: the Track A listing under
https://superteam.fun/earn/hackathon/long-tail
(profile: https://superteam.fun/earn/t/argianwirawans06)

Fields to fill (draft copy ready to paste):

- **Project name:** Solana Long-Tail Radar
- **GitHub repo:** `https://github.com/argian-wirawans06/solana-long-tail-radar` (after Step 1)
- **Live demo:** URL from Step 2
- **Demo video:** URL from Step 3
- **One-liner:** Analytics dashboard that scores Solana launchpad tokens
  for survival, tracks narrative rotation across CoinGecko categories, and
  generates a daily market recap — built entirely on the CoinGecko API.
- **Description:** reuse README intro + "How the Survival Score works"
  table; state explicitly: data exclusively from CoinGecko API (Pro/
  Analyst plan for snapshot refreshes; keyless public API for in-browser
  refresh), Solana categories used (`pump-fun`, `solana-ecosystem`,
  `solana-meme-coins`), all work new since 1 Dec 2026.
- **Track:** Analytics, Data & Media (Track A)

Submit **before 15 Dec 2026, 23:59 UTC** — target internal lock:
**14 Dec evening WIB**, leaving a full day of buffer. After submitting,
screenshot the confirmation and log it in the tracked goal
(goal_e999ab1aab73).

## Order of operations

0. Pre-flight → 1. Repo → 2. Deploy (+ post-deploy checks) → 3. Video →
4. Submit → confirmation screenshot. Each step waits for Ren's go.
