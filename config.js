// Runtime config for the live demo.
//
// SECURITY — server-side key design: this file intentionally contains NO
// API key, and the browser app never sends one. The CoinGecko Analyst (Pro)
// key is used ONLY locally by scripts/fetch-snapshot.mjs (read from the
// gitignored .env) to refresh the bundled snapshot against the Pro API.
// The browser's live refresh uses the keyless public API only, and the
// bundled snapshot is the primary data path.
// Rule from the hackathon confirmation: "Keep your API key private and out
// of public repositories." Never paste a real key in here.
window.LONGTAIL_CONFIG = { apiBase: 'https://api.coingecko.com/api/v3' };
