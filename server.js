// Bloomberg Terminal Proxy Server
// Run: npm install && node server.js
// Then open the terminal on your iPad and enter your computer's local IP

const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
const PORT = 3001;
const FINNHUB_KEY = "d739e4hr01qjjol27f50d739e4hr01qjjol27f5g";

app.use(cors()); // Allow requests from your iPad

// ── Finnhub quote ────────────────────────────────────────────────────────────
app.get("/quote", async (req, res) => {
  const { symbol } = req.query;
  if (!symbol) return res.status(400).json({ error: "symbol required" });
  try {
    const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${FINNHUB_KEY}`);
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Finnhub batch quotes ─────────────────────────────────────────────────────
app.get("/quotes", async (req, res) => {
  const { symbols } = req.query; // comma-separated
  if (!symbols) return res.status(400).json({ error: "symbols required" });
  const list = symbols.split(",");
  try {
    const results = await Promise.all(
      list.map(s =>
        fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(s.trim())}&token=${FINNHUB_KEY}`)
          .then(r => r.json())
          .then(d => ({ symbol: s.trim(), ...d }))
      )
    );
    res.json(results);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Finnhub news ─────────────────────────────────────────────────────────────
app.get("/news", async (req, res) => {
  const to   = new Date().toISOString().slice(0, 10);
  const from = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
  try {
    const r = await fetch(`https://finnhub.io/api/v1/news?category=general&from=${from}&to=${to}&token=${FINNHUB_KEY}`);
    const data = await r.json();
    res.json(Array.isArray(data) ? data.slice(0, 10) : []);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── CoinGecko crypto ─────────────────────────────────────────────────────────
app.get("/crypto", async (req, res) => {
  try {
    const r = await fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=8&page=1&sparkline=false&price_change_percentage=24h"
    );
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── CoinGecko global ─────────────────────────────────────────────────────────
app.get("/crypto/global", async (req, res) => {
  try {
    const r = await fetch("https://api.coingecko.com/api/v3/global");
    const data = await r.json();
    res.json(data.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n✅ Bloomberg Proxy running on port ${PORT}`);
  console.log(`\n📱 To find your local IP (enter in the terminal on iPad):`);
  console.log(`   Mac:     System Settings → Wi-Fi → Details`);
  console.log(`   Windows: Run "ipconfig" in Command Prompt`);
  console.log(`\n🔗 Test it: http://localhost:${PORT}/health\n`);
});
