#!/usr/bin/env node
// crawler/import-approved.js
// ─────────────────────────────────────────────────────────────────────────────
// Reads crawler-suggestions.json, finds entries with status="approved" and
// at least 2 tabooSuggestions, and appends them to src/data/words.json.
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
    console.log('No approved suggestions found.')
    console.log('Set status="approved" and fill in tabooSuggestions[] in crawler-suggestions.json first.')
    process.exit(0)
  }

  const existingWords = new Set(words.map(w => w.word.toLowerCase()))
  let added = 0

  for (const s of approved) {
    if (existingWords.has(s.suggestedWord.toLowerCase())) {
      console.log(`  ⚠️  Skipping duplicate: "${s.suggestedWord}"`)
      continue
    }

    // Generate a simple ID: first 2 letters of category + timestamp suffix
    const code = s.category.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    const id   = `${code}${Date.now().toString().slice(-4)}`

    words.push({
      id,
      category: s.category,
      word:     s.suggestedWord,
      taboo:    s.tabooSuggestions.slice(0, 5),
      active:   true,
    })
    added++
    console.log(`  ✅  Added: "${s.suggestedWord}" [${s.category}]`)
  }

  // Mark imported entries so we don't re-import them next time
  const updatedSugg = suggestions.map(s =>
    s.status === 'approved' ? { ...s, status: 'imported' } : s
  )

  fs.writeFileSync(WORDS_FILE, JSON.stringify(words, null, 2))
  fs.writeFileSync(SUGG_FILE,  JSON.stringify(updatedSugg, null, 2))

  console.log(`\n✅  Imported ${added} new words.`)
  console.log(`📚  Total deck size: ${words.length} words`)
  console.log('\nCommit src/data/words.json and push to GitHub to go live.')
} catch (e) {
  console.error('Import error:', e.message)
  process.exit(1)
}
