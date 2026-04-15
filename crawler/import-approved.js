#!/usr/bin/env node
// crawler/import-approved.js
// ─────────────────────────────────────────────────────────────────────────────
// Reads crawler-suggestions.json, finds entries with status="approved" and
// at least 2 tabooSuggestions, and appends them to src/data/words.json.
//
// Automatically detects & skips duplicates.
//
// Usage: node import-approved.js
// ─────────────────────────────────────────────────────────────────────────────

const fs   = require('fs')
const path = require('path')

const SUGG_FILE  = path.join(__dirname, 'crawler-suggestions.json')
const WORDS_FILE = path.join(__dirname, '../src/data/words.json')

try {
  const suggestions = JSON.parse(fs.readFileSync(SUGG_FILE, 'utf8'))
  const words       = JSON.parse(fs.readFileSync(WORDS_FILE, 'utf8'))

  // Only import approved entries that have taboo words filled in
  const approved = suggestions.filter(s =>
    s.status === 'approved' &&
    Array.isArray(s.tabooSuggestions) &&
    s.tabooSuggestions.length >= 2
  )

  if (!approved.length) {
    console.log('\n⚠️  No approved suggestions found.\n')
    console.log('Set status="approved" and fill in tabooSuggestions[] in crawler-suggestions.json first.')
    console.log('Run: node review.js\n')
    process.exit(0)
  }

  console.log(`\n🔄 Importing ${approved.length} approved words...\n`)

  const existingWords = new Set(words.map(w => w.word.toLowerCase()))
  let added = 0
  let skipped = 0

  for (const s of approved) {
    // Check for duplicates (case-insensitive)
    if (existingWords.has(s.word.toLowerCase())) {
      console.log(`  ⚠️  DUPLICATE: "${s.word}" (${s.category}) — already in word bank`)
      skipped++
      continue
    }

    // Generate a simple ID based on category + seq number
    const lastId = words
      .filter(w => w.category === s.category)
      .map(w => parseInt(w.id.slice(-3)))
      .sort((a, b) => b - a)[0] || 0
    
    const nextNum = (lastId + 1).toString().padStart(3, '0')
    const catCode = s.category
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
    const id = `${catCode}${nextNum}`

    // Ensure exactly 5 taboo words (trim or pad as needed)
    const taboo = s.tabooSuggestions.slice(0, 5)
    if (taboo.length < 5) {
      console.log(`  ⚠️  "${s.word}" has only ${taboo.length}/5 taboo words (padding with empty strings)`)
      while (taboo.length < 5) taboo.push('')
    }

    words.push({
      id,
      category: s.category,
      word: s.word,
      taboo: taboo,
      active: true,
    })

    existingWords.add(s.word.toLowerCase())
    added++
    console.log(`  ✅  Added: "${s.word}" [${id}] (${s.category})`)
  }

  // Mark imported entries so we don't re-import them next time
  const updatedSugg = suggestions.map(s =>
    s.status === 'approved' ? { ...s, status: 'imported' } : s
  )

  fs.writeFileSync(WORDS_FILE, JSON.stringify(words, null, 2))
  fs.writeFileSync(SUGG_FILE,  JSON.stringify(updatedSugg, null, 2))

  console.log(`\n${'─'.repeat(60)}`)
  console.log(`✅  Imported: ${added} new words`)
  if (skipped > 0) console.log(`⚠️  Skipped: ${skipped} duplicates`)
  console.log(`📚  Total word bank: ${words.length} words`)
  console.log(`\n💡 Next: Commit & push to go live`)
  console.log(`   git add src/data/words.json`)
  console.log(`   git commit -m "📝 Added ${added} new words from crawler"`)
  console.log(`   git push\n`)
} catch (e) {
  console.error('❌ Import error:', e.message)
  process.exit(1)
}

