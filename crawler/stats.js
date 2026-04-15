#!/usr/bin/env node
// crawler/stats.js
// ─────────────────────────────────────────────────────────────────────────────
// Word bank statistics & comparison with crawler suggestions.
// Shows duplicates, coverage by category, and what's trending.
//
// Usage: node stats.js
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs')
const path = require('path')
const Table = require('cli-table3')

const SUGG_FILE = path.join(__dirname, 'crawler-suggestions.json')
const WORDS_FILE = path.join(__dirname, '../src/data/words.json')

function main() {
  console.log('\n🦁 ZUIO Word Bank Statistics\n')

  try {
    const words = JSON.parse(fs.readFileSync(WORDS_FILE, 'utf8'))
    const suggestions = fs.existsSync(SUGG_FILE)
      ? JSON.parse(fs.readFileSync(SUGG_FILE, 'utf8'))
      : []

    // ── Existing words by category ──────────────────────────────────────
    const byCategory = {}
    words.forEach(w => {
      if (!byCategory[w.category]) byCategory[w.category] = []
      byCategory[w.category].push(w.word)
    })

    console.log('📚 EXISTING WORD BANK:\n')
    const catTable = new Table({
      head: ['Category', 'Count', 'Words'],
      colWidths: [25, 10, 50]
    })

    Object.entries(byCategory).forEach(([cat, words]) => {
      catTable.push([cat, words.length, words.slice(0, 3).join(', ') + (words.length > 3 ? '...' : '')])
    })

    console.log(catTable.toString())
    console.log(`\nTotal: ${words.length} words\n`)

    // ── Crawler suggestions analysis ────────────────────────────────────
    if (suggestions.length === 0) {
      console.log('Crawler has no suggestions yet. Run: node crawler.js\n')
      return
    }

    const approved = suggestions.filter(s => s.status === 'approved')
    const pending = suggestions.filter(s => s.status === 'pending')
    const rejected = suggestions.filter(s => s.status === 'rejected')
    const existingWordSet = new Set(words.map(w => w.word.toLowerCase()))

    console.log('🔍 CRAWLER SUGGESTIONS:\n')
    const suggTable = new Table({
      head: ['Status', 'Count', '%'],
      colWidths: [15, 10, 10]
    })

    const total = suggestions.length
    suggTable.push(
      ['✅ Approved', approved.length, `${Math.round(approved.length / total * 100)}%`],
      ['⏳ Pending', pending.length, `${Math.round(pending.length / total * 100)}%`],
      ['❌ Rejected', rejected.length, `${Math.round(rejected.length / total * 100)}%`]
    )

    console.log(suggTable.toString())

    // ── Duplicate detection ─────────────────────────────────────────────
    const duplicates = suggestions.filter(s =>
      existingWordSet.has(s.word.toLowerCase())
    )

    if (duplicates.length > 0) {
      console.log(`\n⚠️  DUPLICATES FOUND (${duplicates.length}):\n`)
      duplicates.forEach(d => {
        console.log(`   • "${d.word}" (${d.category}) — already in word bank`)
      })
    }

    // ── Top sources ─────────────────────────────────────────────────────
    const bySource = {}
    suggestions.forEach(s => {
      bySource[s.source] = (bySource[s.source] || 0) + 1
    })

    console.log(`\n📰 TOP SOURCES:\n`)
    Object.entries(bySource)
      .sort(([, a], [, b]) => b - a)
      .forEach(([src, count]) => {
        console.log(`   • ${src}: ${count} suggestions`)
      })

    // ── Top categories from suggestions ─────────────────────────────────
    const suggCategories = {}
    suggestions.forEach(s => {
      suggCategories[s.category] = (suggCategories[s.category] || 0) + 1
    })

    console.log(`\n📂 SUGGESTED CATEGORIES:\n`)
    Object.entries(suggCategories)
      .sort(([, a], [, b]) => b - a)
      .forEach(([cat, count]) => {
        const existing = byCategory[cat] ? byCategory[cat].length : 0
        console.log(`   • ${cat}: ${count} suggestions (${existing} existing)`)
      })

    // ── Action recommendation ───────────────────────────────────────────
    if (approved.length > 0) {
      console.log(`\n💡 READY TO IMPORT:\n`)
      console.log(`   ${approved.length} approved words waiting to be added.`)
      console.log(`   Run: node import-approved.js\n`)
    } else if (pending.length > 0) {
      console.log(`\n💡 NEXT STEP:\n`)
      console.log(`   ${pending.length} pending words need review.`)
      console.log(`   Run: node review.js\n`)
    }
  } catch (err) {
    console.error('❌ Error:', err.message)
    process.exit(1)
  }
}

main()
