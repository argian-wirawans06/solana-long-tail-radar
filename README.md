# 📡 Solana Long-Tail Radar

**Superteam Earn — Long Tail: a CoinGecko API Hackathon on Solana · Track A (Analytics, Data & Media)**

Most Solana launchpad tokens die within weeks. This dashboard turns raw
CoinGecko API data into three things a reader can act on in under a minute:

1. **🛟 Launchpad Survival Score** — every Pump.fun-ecosystem token scored
   0–100 on whether it shows the statistical fingerprints of a survivor.
2. **🔄 Narrative Rotation** — which CoinGecko categories capital is flowing
   into and out of right now (Solana ecosystem, Solana meme, Pump.fun, AI,
   DePIN, DeFi, NFT, gaming, RWA and more).
3. **📰 Daily Market Recap** — a plain-language briefing generated
   deterministically from the day's data: global market state, narrative
   leader/laggard, Solana top mover, and how many long-tail tokens currently
   clear the survival bar.

These map directly to the track's suggested ideas: *Launchpad survival*,
*Narrative rotation*, and *Daily market recap*.

## How the Survival Score works (0–100)

CoinGecko's `/coins/markets` payload has no true launch date or pool-depth
field, so the score uses documented proxies — full detail in
[`src/scoring.js`](src/scoring.js):

| Component | Weight | Signal |
|---|---|---|
| Liquidity activity | 25 | 24h volume ÷ market cap (log-scaled) |
| Market-cap maturity | 20 | log₁₀(market cap), $10k → 0 … $100M → 20 |
| Track record | 20 | Days since ATL date (time-on-market proxy), capped at 1 year |
| Momentum stability | 20 | Rewards modest 7d gains; penalises crashes and parabolic blow-offs |
| Resilience | 15 | Distance from ATH + inverse intraday range |

Verdict bands: **70+** Established survivor · **50–69** Holding on ·
**30–49** Fragile · **<30** Critical.

Narrative Rotation ranks categories by 24h market-cap change, lightly
size-weighted, and excludes micro categories (< $100M) whose percentage
moves would swamp the signal.

## Data — CoinGecko API (Solana)

All data comes from the CoinGecko API. Endpoints used and **verified live
on 5 Dec 2026** against the public (keyless) API:

- `GET /global` — global market state for the recap
- `GET /search/trending` — search-attention panel
- `GET /coins/categories` — narrative rotation (783 categories returned)
- `GET /coins/markets?category=pump-fun` — survival-score universe (100 tokens)
- `GET /coins/markets?category=solana-ecosystem` — Solana movers (100 tokens)
- `GET /coins/markets?category=solana-meme-coins` — meme segment (50 tokens)

The dashboard renders the **bundled snapshot first** (real API data in
`data/snapshot.json`, labelled in the UI with its fetch timestamp — the
snapshot is refreshed locally with the Analyst/Pro key, see below), then
tries a **keyless live refresh** against the public API; whenever the
public rate limit bites it simply keeps the snapshot and says so.

## Live demo

**https://argian-wirawans06.github.io/solana-long-tail-radar/**

Hosted on GitHub Pages from this repo's root. The repo root **is** the
static site root (`index.html`, `app.js`, `styles.css`, `config.js`,
`scoring.js`, `data/snapshot.json`), and all asset paths are relative, so
the site works unchanged under the Pages project subpath. `src/scoring.js`
is the canonical scoring source for the Node scripts; the root
`scoring.js` served to the browser is a byte-identical copy — keep them in
sync.

## Run it locally

Zero dependencies — Node 18+ only.

```bash
node scripts/fetch-snapshot.mjs   # refresh the bundled snapshot (spaced, rate-limit safe)
node scripts/serve.mjs            # http://localhost:4173 (serves the repo root, Pages layout)
node scripts/verify.mjs           # end-to-end pipeline check (snapshot → scores → panels)
```

## CoinGecko API key — server-side only design

The hackathon provides a free **Analyst plan** key. Despite the plan name,
it is a **Pro key**: it works only against
`https://pro-api.coingecko.com/api/v3` with the `x-cg-pro-api-key` header
(500 requests/minute, 500,000 monthly call credits). Sent as a demo key to
the public API it returns HTTP 400.

Architecture rule: **the key never reaches the browser.**

- The key lives only in a local `.env` file (gitignored) and is read only
  by `scripts/fetch-snapshot.mjs`, which refreshes the bundled snapshot
  through the Pro API (~1s spacing under the Pro limits).
- The browser dashboard embeds **no key**: `config.js` (repo root) contains
  no credential, and its live refresh uses the keyless public API only. The
  bundled snapshot is the primary data path.
- Without a key the fetcher still works against the public API with slower
  (~7s) spacing.

This follows the instruction in the hackathon key confirmation email:
*"Keep your API key private and out of public repositories."* Never commit
a real key, and never paste one into any file in this repo.

## What is new since 1 Dec 2026

Everything. This project was created from scratch on 5 Dec 2026 for this
hackathon: scoring methodology, data pipeline, snapshot system, and
dashboard are all new work written inside the build window (1–15 Dec).

## Submission checklist

- [ ] Public GitHub repo — https://github.com/argian-wirawans06/solana-long-tail-radar
- [ ] Live demo link — https://argian-wirawans06.github.io/solana-long-tail-radar/ (GitHub Pages, repo root)
- [ ] 2–3 min demo video — **TODO**
- [x] Uses CoinGecko API for Solana data (verified live, see BUILD_LOG.md)
- [x] Runs end-to-end locally with real data (`node scripts/verify.mjs`)

*Not financial advice. Scores are a transparent heuristic, not a prediction.*
