# ZUIO Launch Checklist & 5-Day Test Plan

## 🚀 Pre-Launch Verification (TODAY)

### ✅ Deployment Pipeline
- [x] GitHub Actions workflow created (`deploy.yml`)
- [x] Vite build configured
- [x] GitHub Secrets set up with Supabase credentials
- [x] Git repo connected to GitHub Pages

**Action:** Go to your repo → **Settings → Pages** and verify:
- Source: **GitHub Actions**
- Deployment status shows ✅ (green checkmark)
- Live URL: `https://mattobryan.github.io/zuio`

### ✅ Game Functionality
- [x] Local dev tested (`npm run dev`)
- [x] All pages load (Home, HowToPlay, Setup, ActiveTurn, GameOver)
- [x] Supabase connection verified
- [x] 60 words seeded in database
- [x] Admin panel accessible with password

**Action:** Test locally one more time:
```bash
npm run dev
# Open http://localhost:5173
# Play 1 full game
# Test Admin panel (password: zuio-admin-2024)
```

### ✅ Code Quality
- [x] No secrets in repo (`.env` ignored)
- [x] Crawler tools working
- [x] Stats dashboard shows word bank
- [x] README updated with all workflows

**Action:** Verify no `.env` in git:
```bash
git log --all --oneline -- .env
# Should show nothing
```

---

## 📅 5-Day Test Plan

### **Day 1: Launch & Smoke Test**

**Morning:**
1. Push final code to `main`
2. Verify GitHub Actions build succeeds (check Actions tab)
3. Test live game at: `https://mattobryan.github.io/zuio`
   - Can you log in?
   - Do words load?
   - Play a full game?
   - Try admin panel?

**Afternoon:**
1. Share link with 2-3 beta testers (friends/family)
2. Ask them to play a game & report issues
3. Check for console errors (F12 → Console tab)
4. Note any UI glitches or gameplay issues

**Metrics to track:**
- Page load time (should be <3s)
- Game stability (no crashes)
- Word display correctness

---

### **Day 2: Crawler Integration & Daily Updates**

**Morning:**
1. Run crawler to fetch trending Kenyan words:
   ```bash
   node crawler/crawler.js
   ```
2. View suggestions:
   ```bash
   node crawler/stats.js
   ```
3. Review & approve 5-10 words:
   ```bash
   node crawler/review.js
   ```

**Afternoon:**
1. Import approved words:
   ```bash
   node crawler/import-approved.js
   ```
2. Commit & push:
   ```bash
   git add src/data/words.json
   git commit -m "📝 Day 2: Added 7 trending words"
   git push
   ```
3. Verify game updates live (should deploy in <2 min)
4. Test new words appear in the game

**Metrics:**
- How many words did crawler find?
- How many did you approve?
- Did they deploy successfully?

---

### **Day 3: UI/UX Polish**

**Morning:** Identify issues from tester feedback
- Mobile responsiveness problems?
- Animation jank?
- Color contrast issues?

**Afternoon:** Make quick fixes
- Update CSS in `src/index.css`
- Adjust component animations
- Test on multiple devices (phone/tablet/desktop)

**Commit any improvements:**
```bash
git commit -m "✨ Day 3: UI polish + mobile fixes"
git push
```

**Metrics:**
- Tester satisfaction score (1-10)
- Mobile render time
- Animation smoothness

---

### **Day 4: Stability & Performance**

**Morning:**
1. Check deployment history in GitHub Actions
2. Review any build failures
3. Monitor game stability (no 404s, all assets load)

**Afternoon:**
1. Run Lighthouse audit:
   - Go to `https://mattobryan.github.io/zuio`
   - F12 → Lighthouse tab
   - Run "Desktop" test
   - Target: Performance >80, Accessibility >90

2. Check browser console for errors:
   - Should see NO red errors
   - Only info/warning messages

**Metrics:**
- Lighthouse scores
- Error count
- Page load quantiles

---

### **Day 5: Final Polish & Go Live Decision**

**Morning:**
1. Compile feedback from all 5 days
2. Run one more crawler cycle:
   ```bash
   node crawler.js && node stats.js && node review.js
   ```
3. Approve & deploy final words

**Afternoon:**
1. Final code cleanup (no console.logs, dead code removed)
2. Update README with "Known Issues" section if any
3. Create LAUNCH announcement

**Decision Gate:**
- ✅ **LAUNCH:** If stable, performant, no critical bugs
- 🔄 **1-week extension:** If needs more UX polish
- ❌ **Hold:** If critical bugs found

---

## 🎯 Success Metrics (Track Daily)

| Metric | Day 1 | Day 2 | Day 3 | Day 4 | Day 5 |
|--------|-------|-------|-------|-------|-------|
| **Build Status** | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| **Page Loads** | Yes/No | Yes/No | Yes/No | Yes/No | Yes/No |
| **Game Plays** | # | # | # | # | # |
| **New Words Added** | — | # | — | — | # |
| **Console Errors** | # | # | # | # | # |
| **Performance (Lighthouse)** | —/— | —/— | —/— | —/— | P/A |
| **Tester Feedback** | Notes | Notes | Notes | Notes | Score |

---

## 📋 Issue Tracking Template

If issues found, log them:

```
## Issue: [Title]
- **Severity:** 🔴 Critical / 🟡 Medium / 🟢 Minor
- **Description:** What's broken?
- **Steps to reproduce:** How to see it?
- **Expected:** What should happen?
- **Actual:** What actually happens?
- **Device:** Desktop/Mobile? Browser?
- **Fix:** (prioritize top 3)
```

---

## 🚀 Post-Launch (After Day 5)

### If Go-Live ✅
1. Set up custom domain (zuiokenya.online)
2. Enable HTTPS
3. Create social media announcement
4. Set up daily crawler schedule (GitHub Actions)

### If Hold
Document what needs fixing, continue with 1-week iteration cycle

---

## Daily Standup Template

Each evening, run:
```bash
# Check live status
curl https://mattobryan.github.io/zuio

# Check deployment status
git log --oneline -5

# Count active features
node crawler/stats.js | grep "Total:"
```

Record:
- ✅ What worked
- ❌ What broke
- 🔄 What needs fixing
- 📈 Metrics improved?

---

## Emergency Contacts/Troubleshooting

**If deployment fails:**
```bash
# Check GitHub Actions for error logs
git push --force-with-lease
# or manually trigger: GitHub repo → Actions → Deploy ZUIO → Run workflow
```

**If game doesn't load:**
```bash
# Clear browser cache (Ctrl+Shift+Del)
# Check Supabase status: https://status.supabase.com
# Check .env variables are in GitHub Secrets
```

**If new words don't appear:**
```bash
node import-approved.js
# Commit changes
git add src/data/words.json
git push
```

---

## 🎉 Day 5 Success Criteria

Ship it if:
- ✅ Game loads & plays smoothly
- ✅ No critical bugs (errors in console)
- ✅ Words import & display correctly
- ✅ Mobile works acceptably
- ✅ Performance score >75 on Lighthouse
- ✅ Testers give thumbs up (7+/10)

**Ready to launch? Let's do this! 🦁**
