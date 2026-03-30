# Prophecy

**Right thesis. Right time.**

Prophecy is a small web app for building **event-driven playbooks**—market-neutral stock baskets tied to a macro view (Fed, geopolitics, earnings, or a freeform thesis). You set probabilities, pick size and horizon, and get back positions, historical analogues, and risk-style metrics. The UI calls it a **playbook** everywhere; it isn’t pretending to be a brokerage.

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

## Deploy on Vercel

The repo includes a serverless handler at `api/anthropic-messages.js` that forwards requests to Anthropic **on the server**. That’s what makes production work: the public site can’t call Anthropic directly from the browser without running into CORS, and you don’t want your key in client-side JS anyway.

1. Import the GitHub repo in [Vercel](https://vercel.com).
2. Defaults are fine: **Build** `npm run build`, **Output** `dist`.
3. In **Project → Settings → Environment Variables**, add:

   **`ANTHROPIC_API_KEY`** = your `sk-ant-...` key  

   Enable it for **Production** (and Preview if you use preview URLs).

4. **Redeploy** after saving env vars. New variables don’t apply to old deployments until you do.

If the app loads but “Generate playbook” complains about a missing key, it’s almost always: wrong name (`ANTHROPIC_API_KEY` not `VITE_...` on Vercel), wrong environment (Production vs Preview), or no redeploy after adding the variable.

---

## Environment variables (cheat sheet)

| Where        | Variable | Purpose |
|-------------|----------|---------|
| Local `.env` | `VITE_ANTHROPIC_API_KEY` | Dev server + Vite proxy |
| Vercel      | `ANTHROPIC_API_KEY` | `/api/anthropic-messages` only |

Never commit `.env`. It’s listed in `.gitignore`.

---

## Repo layout (rough)

- `src/pages/` — Discover, event setup, probability sliders, results, Create, Monitor  
- `src/lib/claude.js` — prompts, JSON parsing, dev vs prod API path  
- `src/lib/playbookSizing.js` — ties max position % to suggested ticker count  
- `api/anthropic-messages.js` — Vercel-only proxy (production)  
- `vercel.json` — SPA fallback so deep links don’t 404  

---

## Notes worth knowing

- **Charts and quotes** in the position detail modal use third-party URLs (e.g. Finviz, Yahoo, TradingView). They can fail to load depending on referrer rules or symbol listing; the outbound links are the reliable escape hatch.
- **Model output** is generated text and JSON, not financial advice. Treat it as a structured starting point, not a recommendation.
- If you rotate your Anthropic key, update both local `.env` and Vercel, then redeploy.
