'use strict';
const CFG = window.LONGTAIL_CONFIG || { apiBase: 'https://api.coingecko.com/api/v3' };
const $ = s => document.querySelector(s);
const fmt$ = n => n == null ? '—' : n >= 1e9 ? '$' + (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? '$' + (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? '$' + (n / 1e3).toFixed(1) + 'K' : '$' + (+n).toFixed(4);
const pct = n => n == null ? '—' : (n >= 0 ? '+' : '') + (+n).toFixed(1) + '%';
const WATCH_CATEGORIES = ['solana-ecosystem','solana-meme-coins','pump-fun','meme-token','artificial-intelligence','ai-agents','depin','decentralized-finance-defi','non-fungible-tokens-nft','gaming','real-world-assets-rwa','layer-1','solana-tokenized-stocks','tokenized-stock'];

async function live(path) {
  // Keyless public API only — the browser NEVER carries the Pro/Analyst key.
  // The key lives server-side (local .env) and only refreshes the snapshot.
  const r = await fetch(CFG.apiBase + path);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

function render(data, label) {
  $('#status').textContent = label;
  const S = window.LongTailScoring;
  const pump = (data.pumpFun || []).map(c => ({ ...c, _score: S.survivalScore(c) })).sort((a, b) => b._score.total - a._score.total);
  const solana = (data.solanaEcosystem || []).map(c => ({ ...c, _score: S.survivalScore(c) }));
  const cats = (data.categories || []).filter(c => WATCH_CATEGORIES.includes(c.id));
  const narratives = S.narrativeRotation(cats.length ? cats : (data.categories || []).slice(0, 40));

  $('#recap').innerHTML = S.dailyRecap({ global: data.global, narratives, trending: data.trending, solana: pump }).map(l => `<p>${l}</p>`).join('');
  $('#survival tbody').innerHTML = pump.slice(0, 30).map((c, i) => `<tr>
    <td>${i + 1}</td><td><img src="${c.image}" width="18" height="18" alt=""> ${c.name} <span class="sym">${c.symbol.toUpperCase()}</span></td>
    <td><span class="score s${Math.floor(c._score.total / 25)}">${c._score.total}</span></td><td>${c._score.verdict}</td>
    <td>${fmt$(c.current_price)}</td><td class="${c.price_change_percentage_24h >= 0 ? 'up' : 'down'}">${pct(c.price_change_percentage_24h)}</td>
    <td>${pct(c.price_change_percentage_7d_in_currency)}</td><td>${fmt$(c.market_cap)}</td><td>${c._score.turnover}%</td><td>${c._score.ageDays}d</td></tr>`).join('');
  const li = n => `<li><b>${n.name}</b> — ${pct(n.change24h)} / 24h · ${fmt$(n.marketCap)}</li>`;
  $('#inflow').innerHTML = narratives.slice(0, 6).map(li).join('');
  $('#outflow').innerHTML = narratives.slice(-6).reverse().map(li).join('');
  $('#trending').innerHTML = ((data.trending && data.trending.coins) || []).slice(0, 10).map(t => `<span class="chip">#${t.item.market_cap_rank || '?'} ${t.item.name} (${t.item.symbol})</span>`).join('');
}

async function boot() {
  let snap = null;
  try { const r = await fetch('./data/snapshot.json'); if (r.ok) { const j = await r.json(); snap = j.data; render(snap, `Snapshot data — fetched ${j.fetched_at} (live refresh pending…)`); } } catch (e) { /* no snapshot */ }
  try {
    const [global, trending, categories, pumpFun, solanaEcosystem] = [
      await live('/global'), await live('/search/trending'), await live('/coins/categories'),
      await live('/coins/markets?vs_currency=usd&category=pump-fun&order=market_cap_desc&per_page=50&page=1&price_change_percentage=24h,7d'),
      await live('/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=50&page=1&price_change_percentage=24h,7d')];
    render({ global, trending, categories, pumpFun, solanaEcosystem }, `LIVE CoinGecko data — refreshed ${new Date().toLocaleString()}`);
  } catch (e) {
    if (snap) $('#status').textContent = $('#status').textContent.replace('live refresh pending…', 'live refresh rate-limited, showing snapshot');
    else $('#status').textContent = 'Could not load live data or snapshot: ' + e.message;
  }
}
boot();
