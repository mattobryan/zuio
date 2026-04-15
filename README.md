# 🦁 ZUIO — The Living Kenyan Word Game

> **Sema bila maneno marufuku.** — Say it without the forbidden words.

A fully updatable digital word game built on Kenyan culture, slang, history, and people. Powered by React + Supabase. Deployed free on GitHub Pages.

---

## 🚀 Quick Start — From Zero to Live in 30 Minutes

### Step 1 — Prerequisites

Install these once on your machine:
- **Node.js v20 LTS** → [nodejs.org](https://nodejs.org)
- **Git** → [git-scm.com](https://git-scm.com)
- A **GitHub account** → [github.com](https://github.com)
- A **Supabase account** (free) → [supabase.com](https://supabase.com)

---

### Step 2 — Set Up Supabase Database

1. Log in to [supabase.com](https://supabase.com) and click **New Project**
2. Name it `zuio`, choose the **Frankfurt** region (closest to Kenya), set a password
3. Wait ~2 minutes for the database to provision
4. Go to **SQL Editor → New Query**, paste the schema from `src/lib/supabase.js`, and click **Run**
5. Then paste the seed INSERT statements from the same file and **Run** again
6. Go to **Project Settings → API** and copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public** key (long string)

---

### Step 3 — Set Up the Repository

```bash
# Clone or download this project, then:
cd zuio

# Copy the environment template
cp .env.example .env

# Edit .env and fill in your Supabase values
nano .env   # or open in any text editor
```

Your `.env` should look like:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_PASSWORD=choose-a-strong-password
```

```bash
# Install dependencies
npm install

# Test locally
npm run dev
# Open http://localhost:3000
```

---

### Step 4 — Push to GitHub

```bash
# Create a new EMPTY repo on github.com named "zuio"
# Then in your terminal:

git init
git add .
git commit -m "🦁 ZUIO launch"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/zuio.git
git push -u origin main
```

---

### Step 5 — Add Secrets to GitHub

GitHub Actions needs your environment variables at build time:

1. GitHub repo → **Settings → Secrets and variables → Actions**
2. Click **New repository secret** for each:

| Secret name             | Value                        |
|-------------------------|------------------------------|
| `VITE_SUPABASE_URL`     | Your Supabase project URL    |
| `VITE_SUPABASE_ANON_KEY`| Your Supabase anon key       |
| `VITE_ADMIN_PASSWORD`   | Your admin panel password    |

---

### Step 6 — Enable GitHub Pages

1. GitHub repo → **Settings → Pages**
2. Source: **GitHub Actions**
3. Save

That's it. Every push to `main` auto-builds and deploys.

**Your live URL:** `https://YOUR-USERNAME.github.io/zuio`

---

## 📁 Project Structure

```
zuio/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Auto-deploy to GitHub Pages on push
├── crawler/
│   ├── crawler.js              # Scrape Kenyan news RSS for new word ideas
│   └── import-approved.js      # Push reviewed words into the word bank
├── src/
│   ├── App.jsx                 # Root — screen routing + game state
│   ├── main.jsx                # React entry point
│   ├── index.css               # Global styles
│   ├── components/
│   │   ├── Shared.jsx          # Reusable UI atoms (Btn, TimerRing, etc.)
│   │   ├── Home.jsx            # Landing screen
│   │   ├── HowToPlay.jsx       # Rules + example card
│   │   ├── Setup.jsx           # Team names, target score, category filter
│   │   ├── PreTurn.jsx         # Handoff screen between teams
│   │   ├── ActiveTurn.jsx      # 60s timer, card, ✓/✗/Skip buttons
│   │   ├── TurnSummary.jsx     # Score after each turn
│   │   ├── GameOver.jsx        # Final results
│   │   ├── AdminLogin.jsx      # Password gate
│   │   └── Admin.jsx           # Word bank CRUD
│   ├── hooks/
│   │   ├── useWords.js         # Load from Supabase (with offline fallback)
│   │   └── useAdmin.js         # Supabase write operations (add/edit/retire)
│   ├── lib/
│   │   ├── supabase.js         # Supabase client + full SQL schema
│   │   └── design.js           # Colour tokens, CATEGORIES, shuffle()
│   └── data/
│       └── words.json          # 60-word offline seed / fallback
├── public/
│   └── manifest.json           # PWA manifest (makes it installable)
├── .env.example                # Environment variable template
├── .gitignore
├── index.html                  # HTML entry point with SEO meta
├── package.json
├── vite.config.js
└── README.md
```

---

## 🔄 Updating the Game After Launch

### Option A — Via Supabase Dashboard (Easiest)

1. Go to [app.supabase.com](https://app.supabase.com) → your project → **Table Editor → words**
2. Click **Insert row**
3. Fill in `word`, `category`, `taboo` (as an array, e.g. `["beans","mix","boil","school","maize"]`)
4. Click **Save** — live immediately for all players

### Option B — Via Admin Panel

1. Open your live game URL
2. Scroll to the bottom, click **ADMIN**
3. Enter your admin password
4. Fill in the form and click **ONGEZA — ADD**

### Option C — Via Crawler + Import

```bash
cd crawler

# Crawl Kenyan news for trending word suggestions
node crawler.js

# Review crawler-suggestions.json:
# - Add tabooSuggestions for words you want
# - Set status = "approved"

# Import approved words into src/data/words.json
node import-approved.js

# Commit and push — auto-deploys in ~2 minutes
git add src/data/words.json
git commit -m "Add 10 new trending words"
git push
```

---

## 🎮 Game Rules Summary

| Action | Points |
|---|---|
| Team guesses the word ✓ | +1 |
| Clue Giver says a taboo word ✗ | −1 |
| Skip | 0 |

- 60 seconds per turn
- Whole team shouts answers (no single guesser)
- First team to reach the agreed target score wins
- Tied? Play a sudden death tiebreaker round

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast, component-based, simple |
| Database | Supabase (PostgreSQL) | Free, real-time, no backend needed |
| Hosting | GitHub Pages | Free, auto-deploys on push |
| Fonts | Bebas Neue + Inter | Bold display + clean body |
| Offline | localStorage cache | Works without internet after first load |

---

## 🗺 Roadmap

| Feature | Status |
|---|---|
| PWA service worker (full offline) | Next |
| Category filtering in game setup | ✅ Done |
| Supabase realtime (live word updates without reload) | Next |
| Paystack payment for premium word packs | Planned |
| Online multiplayer | Planned |
| Sound effects | Planned |

---

## 📄 Legal

ZUIO is an original work. The word-guessing mechanic (describe a word without saying forbidden words) is not protected by copyright anywhere in the world — including Kenya (Copyright Act, Cap 130). All content — words, rules, design, code — is original to this project.

ZUIO is not affiliated with or endorsed by Hasbro Inc.

Register the ZUIO brand with **KIPI** (Kenya Industrial Property Institute) at [kipi.go.ke](https://www.kipi.go.ke) to protect your own brand in Kenya.

---

*ZUIO v1.0 · Made in Nairobi 🇰🇪*
