#!/usr/bin/env node
// crawler/crawler.js
// ─────────────────────────────────────────────────────────────────────────────
// ZUIO Word Crawler — scrapes Kenyan media RSS feeds for trending words.
//
// Usage:
//   node crawler.js                     — crawl all sources
//   node crawler.js --source=mpasho     — single source
//   node crawler.js --dry-run           — preview, don't save
//
// Output: crawler-suggestions.json
// Review that file, add taboo words, set status="approved",
// then run: node import-approved.js
// ─────────────────────────────────────────────────────────────────────────────

const https = require('https')
const http  = require('http')
const fs    = require('fs')
const path  = require('path')

// ── CLI flags ─────────────────────────────────────────────────────────────
const ARGS         = process.argv.slice(2)
const DRY_RUN      = ARGS.includes('--dry-run')
const SOURCE_ARG   = (ARGS.find(a => a.startsWith('--source=')) || '').split('=')[1]
const OUT_FILE     = path.join(__dirname, 'crawler-suggestions.json')
const WORDS_FILE   = path.join(__dirname, '../src/data/words.json')

// ── News sources (all have free public RSS feeds) ─────────────────────────
const SOURCES = [
  { name: 'citizen',       label: 'Citizen Digital',   rss: 'https://www.citizen.digital/feed'                    },
  { name: 'nation',        label: 'Nation Africa',      rss: 'https://nation.africa/kenya/rss.xml'                 },
  { name: 'standard',      label: 'Standard Media',     rss: 'https://www.standardmedia.co.ke/rss/articles.xml'    },
  { name: 'tuko',          label: 'Tuko.co.ke',         rss: 'https://www.tuko.co.ke/rss/all.xml'                  },
  { name: 'mpasho',        label: 'Mpasho (Sheng/Ent)', rss: 'https://mpasho.co.ke/feed'                           },
]

// ── Kenyan-specific patterns to detect ────────────────────────────────────
const PATTERNS = [
  // Known Sheng / slang words
  /\b(poa|sawa|fiti|manze|niaje|mbogi|chali|dem|ngeta|rada|wueh|uko|niko|msee|buda|dame)\b/gi,
  // Political / civic terms
  /\b(hustler|dynasty|wheelbarrow|bunge|waziri|gavana|senator|azimio|jubilee|devolution)\b/gi,
  // Cultural markers
  /\b(matatu|kibanda|jua[\s-]kali|boda[\s-]boda|mama[\s-]mboga|nyama[\s-]choma|harambee)\b/gi,
]

// Words too generic to make good game cards
const STOP_WORDS = new Set([
  'kenya','nairobi','county','government','police','people','says','told',
  'new','year','time','after','will','with','that','this','from','have',
  'been','they','were','said','also','more','than','when','what','where',
])

// ── Category guesser ──────────────────────────────────────────────────────
function guessCategory(word) {
  const w = word.toLowerCase()
  if (/ugali|chapati|nyama|chai|sukuma|pilau|mandazi|githeri|omena|mutura|wali|samaki/.test(w))
    return 'Food & Drink'
  if (/nairobi|mombasa|kisumu|nakuru|eldoret|park|lake|forest|mara|mountain|valley/.test(w))
    return 'Places & Landmarks'
  if (/poa|sawa|fiti|manze|niaje|mbogi|chali|dem|rada|wueh|ngeta|msee/.test(w))
    return 'Slang & Language'
  if (/waziri|bunge|gavana|senator|hustler|dynasty|jubilee|azimio|devolution/.test(w))
    return 'Politics & History'
  if (/matatu|boda|jua.kali|harambee|leso|ngoma|mahari|safari|kibanda/.test(w))
    return 'Culture & Traditions'
  return 'People & Personalities'  // Default for proper nouns
}

// ── HTTP fetch ─────────────────────────────────────────────────────────────
function fetchUrl(url, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 5) return reject(new Error('Too many redirects'))
    const client = url.startsWith('https') ? https : http
    const req = client.get(url, {
      headers: { 'User-Agent': 'ZUIOCrawler/1.0 (educational word game)' },
      timeout: 12000,
    }, res => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return fetchUrl(res.headers.location, redirectCount + 1).then(resolve).catch(reject)
      }
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end',  () => resolve(data))
    })
    req.on('error',   reject)
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')) })
  })
}

// ── Parse RSS — extract headline titles ───────────────────────────────────
function parseHeadlines(xml) {
  const titles = []
  const re     = /<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/g
  let m
  while ((m = re.exec(xml)) !== null && titles.length < 60) {
    const t = m[1].trim()
      .replace(/&amp;/g,'&').replace(/&lt;/g,'<')
      .replace(/&gt;/g,'>').replace(/&quot;/g,'"')
    if (t && t.length > 4 && !t.includes('<?xml')) titles.push(t)
  }
  return titles
}

// ── Extract candidate words from headlines ────────────────────────────────
function extractCandidates(headlines, sourceName) {
  const candidates = []
  const seen       = new Set()

  for (const headline of headlines) {
    // 1. Pattern-matched Kenyan terms
    for (const pattern of PATTERNS) {
      const matches = headline.match(pattern) || []
      for (const match of matches) {
        const key = match.trim().toLowerCase()
        if (!seen.has(key) && !STOP_WORDS.has(key) && key.length > 2) {
          candidates.push({
            raw:        match.trim(),
            normalized: key,
            source:     sourceName,
            headline:   headline.slice(0, 80),
            confidence: 'high',
            category:   guessCategory(key),
          })
          seen.add(key)
        }
      }
    }

    // 2. Capitalised proper noun phrases (2-3 words) — likely names/places
    const properRe = /\b([A-Z][a-z]+(?:\s[A-Z][a-z]+){1,2})\b/g
    let pm
    while ((pm = properRe.exec(headline)) !== null) {
      const phrase = pm[1].trim()
      const key    = phrase.toLowerCase()
      const first  = phrase.split(' ')[0].toLowerCase()
      if (!seen.has(key) && !STOP_WORDS.has(first) && phrase.length > 5) {
        candidates.push({
          raw:        phrase,
          normalized: key,
          source:     sourceName,
          headline:   headline.slice(0, 80),
          confidence: 'medium',
          category:   guessCategory(key),
        })
        seen.add(key)
      }
    }
  }

  return candidates
}

// ── Load existing words to avoid duplicates ────────────────────────────────
function loadExistingWords() {
  try {
    return new Set(
      JSON.parse(fs.readFileSync(WORDS_FILE, 'utf8'))
        .map(w => w.word.toLowerCase())
    )
  } catch { return new Set() }
}

// ── Deduplicate + format final suggestions ─────────────────────────────────
function buildSuggestions(allCandidates, existingWords) {
  // Dedup across sources — prefer 'high' confidence
  const deduped = {}
  for (const c of allCandidates) {
    if (!deduped[c.normalized] || c.confidence === 'high') deduped[c.normalized] = c
  }

  return Object.values(deduped)
    .filter(c => !existingWords.has(c.normalized))
    .sort((a, b) => a.confidence === 'high' ? -1 : 1)
    .map((c, i) => ({
      id:               `CRAWL-${Date.now()}-${i}`,
      suggestedWord:    c.raw,
      category:         c.category,
      confidence:       c.confidence,
      source:           c.source,
      foundIn:          c.headline,
      status:           'pending',     // → 'approved' or 'rejected'
      tabooSuggestions: [],            // YOU fill these in before approving
      crawledAt:        new Date().toISOString(),
    }))
}

// ── Main ──────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n🦁 ZUIO Word Crawler')
  console.log('=====================')
  if (DRY_RUN) console.log('⚠️  DRY RUN — nothing saved\n')

  const toRun = SOURCE_ARG
    ? SOURCES.filter(s => s.name === SOURCE_ARG)
    : SOURCES

  if (!toRun.length) {
    console.error(`Source "${SOURCE_ARG}" not found. Options: ${SOURCES.map(s=>s.name).join(', ')}`)
    process.exit(1)
  }

  const existing      = loadExistingWords()
  const allCandidates = []

  console.log(`📚 ${existing.size} existing words (will skip duplicates)\n`)

  for (const src of toRun) {
    process.stdout.write(`⏳ ${src.label}... `)
    try {
      const xml        = await fetchUrl(src.rss)
      const headlines  = parseHeadlines(xml)
      const candidates = extractCandidates(headlines, src.name)
      allCandidates.push(...candidates)
      console.log(`✅  ${headlines.length} headlines → ${candidates.length} candidates`)
    } catch (e) {
      console.log(`❌  ${e.message}`)
    }
  }

  const suggestions = buildSuggestions(allCandidates, existing)
  console.log(`\n✨ ${suggestions.length} new unique suggestions`)

  if (suggestions.length) {
    console.log('\n📝 Top 10:')
    suggestions.slice(0, 10).forEach((s, i) =>
      console.log(`  ${i+1}. "${s.suggestedWord}" [${s.category}] (${s.confidence}) — ${s.source}`)
    )
  }

  if (!DRY_RUN) {
    // Merge with existing suggestions file — keep previously approved/rejected entries
    let prev = []
    try { prev = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8')) } catch {}
    const prevWords = new Set(prev.map(s => s.suggestedWord.toLowerCase()))
    const newOnly   = suggestions.filter(s => !prevWords.has(s.suggestedWord.toLowerCase()))
    const merged    = [...prev, ...newOnly]
    fs.writeFileSync(OUT_FILE, JSON.stringify(merged, null, 2))
    console.log(`\n💾 Saved ${newOnly.length} new suggestions → ${OUT_FILE}`)
    console.log(`   Total pending review: ${merged.filter(s => s.status === 'pending').length}`)
  }

  console.log('\n📌 Next steps:')
  console.log('  1. Open crawler-suggestions.json')
  console.log('  2. For each "pending" entry you like, add 5 tabooSuggestions')
  console.log('  3. Set status = "approved"')
  console.log('  4. Run: node import-approved.js\n')
}

main().catch(e => { console.error(e); process.exit(1) })
