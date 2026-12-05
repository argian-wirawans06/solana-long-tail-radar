#!/usr/bin/env node
/** End-to-end pipeline check: snapshot -> scoring -> all three panels produce output. */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
await import(join(root, 'src/scoring.js'));
const S = globalThis.LongTailScoring;
const snap = JSON.parse(readFileSync(join(root, 'data/snapshot.json'), 'utf8'));
const d = snap.data;
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } console.log('ok -', m); };
assert(snap.fetched_at, 'snapshot has fetched_at: ' + snap.fetched_at);
for (const [k, v] of Object.entries(snap.endpoints)) assert(v.ok, `endpoint ${k} ok (HTTP ${v.status}, ${v.count} items)`);
const scored = d.pumpFun.map(c => ({ ...c, _s: S.survivalScore(c) })).sort((a, b) => b._s.total - a._s.total);
assert(scored.length >= 20, `survival panel rows: ${scored.length}`);
assert(scored.every(c => c._s.total >= 0 && c._s.total <= 100), 'all scores within 0-100');
console.log('  top:', scored.slice(0, 3).map(c => `${c.name}=${c._s.total} (${c._s.verdict})`).join(' | '));
const narr = S.narrativeRotation(d.categories);
assert(narr.length >= 50, `narrative categories ranked: ${narr.length}`);
console.log('  inflow #1:', narr[0].name, narr[0].change24h + '%', '| outflow #1:', narr[narr.length - 1].name, narr[narr.length - 1].change24h + '%');
const recap = S.dailyRecap({ global: d.global, narratives: narr, trending: d.trending, solana: d.pumpFun.map(c => ({ ...c, _score: S.survivalScore(c) })) });
assert(recap.length >= 3, `daily recap paragraphs: ${recap.length}`);
recap.forEach((l, i) => console.log(`  recap[${i}]:`, l.slice(0, 140) + '…'));
console.log('VERIFY PASSED');
