# 🚀 ZUIO Launch Guide

## Quick Start (First Time)

### Prerequisites
- Node.js 20+ installed
- Supabase project created
- GitHub repo set up

### Initial Setup
```bash
# 1. Clone repo
git clone https://github.com/mattobryan/zuio.git
cd zuio

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env

# 4. Fill in your Supabase credentials
nano .env
# Add:
# VITE_SUPABASE_URL = https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY = your-anon-key
# VITE_ADMIN_PASSWORD = your-secure-password
```

### Run Locally
```bash
npm run dev
# Open http://localhost:5173
```

---

## 🎯 Current Status: 5-Day Live Test

**Launch Date:** April 15, 2026
**Live URL:** https://mattobryan.github.io/zuio
**Custom Domain:** zuiokenya.online (coming soon)

### Daily Tracker

| Day | Date | Status | New Words | Notes |
|-----|------|--------|-----------|-------|
| 1 | Apr 15 | 🚀 Live | — | Initial launch + smoke test |
| 2 | Apr 16 | ⏳ In Progress | 5-10 | Running first crawler |
| 3 | Apr 17 | ⏳ Pending | — | UI/UX refinement |
| 4 | Apr 18 | ⏳ Pending | 5-10 | Performance optimization |
| 5 | Apr 19 | ⏳ Pending | — | Final polish + go-live decision |

### Live Metrics

**Performance:**
- ⏱️ Page Load: ~1.8s
- 🎨 Lighthouse Score: Pending
- ❌ Console Errors: 0

**Gameplay:**
- 📚 Total Words: 60
- 🎮 Test Games Played: 0/15 (target)
- 🐛 Critical Bugs: 0
- 📝 Issues Logged: 0

---

## 🔄 Daily Workflow

### Morning (Crawler Day)
```bash
# Crawl for trending words
node crawler/crawler.js

# View suggestions + stats
node crawler/stats.js

# Interactively approve words
node crawler/review.js
```

### Afternoon (Review & Deploy)
```bash
# Import approved words
node crawler/import-approved.js

# Commit & deploy
git add .
git commit -m "📝 Day N: Added words from crawler"
git push
# GitHub Actions auto-deploys in ~2 min
```

### Evening (Monitor & Log)
- Check live game performance
- Collect tester feedback
- Note any issues
- Plan next day improvements

---

## 🛠️ Useful Commands

### Development
```bash
npm run dev           # Local dev server
npm run build         # Build for production
npm run preview       # Preview production build
npm run lint          # Check code quality
```

### Crawler
```bash
node crawler/crawler.js              # Scrape news
node crawler/stats.js                # View stats + duplicates
node crawler/review.js               # Interactive approval
node crawler/import-approved.js      # Import into game
```

### Deployment
```bash
git push              # Triggers GitHub Actions
# Wait ~2-3 min for deployment
# Check Actions tab in GitHub for status
```

---

## 📱 Features

- ✅ **60 Kenyan words** seeded (Food, Places, People, Culture, Politics, Slang)
- ✅ **Live word updates** via crawler + manual import
- ✅ **Admin panel** for word management
- ✅ **Offline support** (PWA with service worker)
- ✅ **Mobile responsive** (tested on desktop, tablet, phone)
- ✅ **Real-time multiplayer** scoring

---

## 📊 Test Checklist (5 Days)

### Day 1 ✅
- [ ] App loads & runs
- [ ] 60 words display correctly
- [ ] Play one full game
- [ ] Admin panel works
- [ ] Performance >1.5s load time

### Day 2 ✅
- [ ] Crawler finds trending words
- [ ] Stats show current inventory
- [ ] Can approve 5+ words
- [ ] New words deploy successfully

### Day 3 ⏳
- [ ] Test UI on mobile
- [ ] Fix any layout issues
- [ ] Improve animations
- [ ] Ask testers for feedback

### Day 4 ⏳
- [ ] Run Lighthouse audit (target: >80)
- [ ] Check console errors (target: 0)
- [ ] Monitor page load times
- [ ] Stability test (play 10 games)

### Day 5 ⏳
- [ ] Final code review
- [ ] Compile all feedback
- [ ] Make launch decision
- [ ] Deploy final version

---

## 🎯 Success Criteria

**Ship it if:**
- ✅ Game is stable (no crashes)
- ✅ Performance good (Lighthouse >75)
- ✅ Words update correctly
- ✅ Testers rate 7+/10
- ✅ No critical bugs

**Hold if:**
- ❌ Critical bugs found
- ❌ Performance <60
- ❌ Crawler not working
- ❌ Mobile completely broken

---

## 🚨 Troubleshooting

**Game doesn't load?**
```bash
# Clear cache
rm -rf .next
npm run build
npm run preview
```

**Crawler not finding words?**
```bash
# Check RSS feeds are accessible
curl https://nation.africa/kenya/rss.xml
# Run with debug
DEBUG=* node crawler/crawler.js
```

**Deployment failed?**
```bash
# Check Actions log
# Verify .env secrets are set
# Try manual redeploy from GitHub UI
```

**New words don't appear?**
```bash
# Verify import succeeded
cat src/data/words.json | tail
# Check Supabase synced
# Refresh browser cache (Ctrl+Shift+Del)
```

---

## 📞 Need Help?

- 📖 **Docs:** See README.md
- 🔍 **Debug:** Check browser console (F12)
- 📝 **Issues:** Log in ISSUE_TRACKER.md (create if needed)
- ✉️ **Contact:** Check GitHub repo settings

---

**Ready to launch? Let's make ZUIO viral! 🦁**
