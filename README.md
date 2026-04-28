# Prophecy

**Right thesis. Right time.**

Prophecy is a small web app for building event-driven playbooks—market-neutral stock baskets tied to a macro view (Fed, geopolitics, earnings, or a freeform thesis). You set probabilities, pick size and horizon, and get back positions, historical analogues, and risk-style metrics. 

Stack: React 18, Vite, Tailwind v4, React Router, Framer Motion, and the Anthropic API (Claude) to generate structured JSON playbooks.

---

## Run it locally

You need Node 18+ and an [Anthropic API key](https://console.anthropic.com/).

```bash
git clone https://github.com/Samiksha-Gah/prophecy.git
cd prophecy
npm install
cp .env.example .env
```

Edit `.env` and set:

```env
VITE_ANTHROPIC_API_KEY=sk-ant-api03-...
```

Then:

```bash
npm run dev
```

Open the URL Vite prints in the terminal (often `http://localhost:5173`). In dev, Vite proxies `/anthropic-api` to Anthropic so the browser isn’t blocked by CORS.

Other commands:

| Command        | What it does        |
|----------------|---------------------|
| `npm run build` | Production bundle → `dist/` |
| `npm run preview` | Serve that bundle locally |
| `npm run lint`   | ESLint              |

---

## Environment variables

| Where        | Variable | Purpose |
|-------------|----------|---------|
| Local `.env` | `VITE_ANTHROPIC_API_KEY` | Dev server + Vite proxy |
| Vercel      | `ANTHROPIC_API_KEY` | `/api/anthropic-messages` only |

---

## Repo layout (rough)

- `src/pages/` — Discover, event setup, probability sliders, results, Create, Monitor  
- `src/lib/claude.js` — prompts, JSON parsing, dev vs prod API path  
- `src/lib/playbookSizing.js` — ties max position % to suggested ticker count  
- `api/anthropic-messages.js` — Vercel-only proxy (production)  
- `vercel.json` — SPA fallback so deep links don’t 404  

---

## Notes

- **Charts and quotes** in the position detail modal use third-party URLs (e.g. Finviz, Yahoo, TradingView). They can fail to load depending on referrer rules or symbol listing; the outbound links are the reliable escape hatch.
- **Model output** is generated text and JSON, not financial advice. Treat it as a structured starting point, not a recommendation.
- If you rotate your Anthropic key, update both local `.env` and Vercel, then redeploy.
