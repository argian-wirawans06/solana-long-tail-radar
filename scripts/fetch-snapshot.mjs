#!/usr/bin/env node
/**
 * Fetch a real CoinGecko snapshot for the bundled fallback + local verification.
 *
 * API key design (server-side key only):
 * - If COINGECKO_API_KEY is set (environment or local .env, which is
 *   gitignored), it is treated as a CoinGecko PRO key: base
 *   https://pro-api.coingecko.com/api/v3 with header `x-cg-pro-api-key`.
 *   (The hackathon Analyst plan key is a Pro key — sending it as a demo key
 *   to api.coingecko.com returns HTTP 400.) Pro plan limits: 500
 *   requests/minute, 500,000 monthly call credits, so spacing drops to ~1s.
 * - Without a key it falls back to the public api.coingecko.com API with
 *   ~7s spacing to respect the public rate limit.
 * - The key is used ONLY here, locally. It is never written into the
 *   snapshot, the browser bundle, or any committed file.
 * - Retries once on 429. Writes data/snapshot.json with fetched_at and
 *   per-endpoint status.
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(join(root, '.env'))) {
  for (const line of readFileSync(join(root, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
const KEY = process.env.COINGECKO_API_KEY || '';
const PRO = Boolean(KEY);
const BASE = PRO ? 'https://pro-api.coingecko.com/api/v3' : 'https://api.coingecko.com/api/v3';
const HEADERS = PRO ? { 'x-cg-pro-api-key': KEY } : {};
const SPACING_MS = PRO ? 1000 : 7000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(path, tries = 2) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(BASE + path, { headers: HEADERS });
    if (res.ok) return { ok: true, status: res.status, data: await res.json() };
    if (res.status === 429 && i + 1 < tries) { await sleep(PRO ? 5000 : 20000); continue; }
    return { ok: false, status: res.status, data: null };
  }
}

const jobs = [
  ['global', '/global'],
  ['trending', '/search/trending'],
  ['categories', '/coins/categories'],
  ['solanaEcosystem', '/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=100&page=1&price_change_percentage=24h,7d'],
  ['pumpFun', '/coins/markets?vs_currency=usd&category=pump-fun&order=market_cap_desc&per_page=100&page=1&price_change_percentage=24h,7d'],
  ['solanaMeme', '/coins/markets?vs_currency=usd&category=solana-meme-coins&order=volume_desc&per_page=50&page=1&price_change_percentage=24h,7d'],
];

const snapshot = { fetched_at: new Date().toISOString(), source: BASE, key_used: PRO, plan: PRO ? 'pro' : 'public', endpoints: {}, data: {} };
for (const [name, path] of jobs) {
  const r = await get(path);
  snapshot.endpoints[name] = { path, ok: r.ok, status: r.status, count: Array.isArray(r.data) ? r.data.length : (r.data ? 1 : 0) };
  snapshot.data[name] = r.data;
  console.log(name, r.status, snapshot.endpoints[name].count);
  await sleep(SPACING_MS);
}
writeFileSync(join(root, 'data/snapshot.json'), JSON.stringify(snapshot, null, 2));
console.log('wrote data/snapshot.json at', snapshot.fetched_at, PRO ? '(Pro key, pro-api base)' : '(keyless public API)');
