#!/usr/bin/env node
// crawler/review.js
// ─────────────────────────────────────────────────────────────────────────────
// Interactive word review dashboard — approve crawler suggestions with ease.
//
// Usage: node review.js
//
// Shows:
//   - Existing words in the database
//   - New crawler suggestions
//   - Automatically detects duplicates
//   - Interactive taboo word selection
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs')
const path = require('path')
const readline = require('readline')

const SUGG_FILE = path.join(__dirname, 'crawler-suggestions.json')
const WORDS_FILE = path.join(__dirname, '../src/data/words.json')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(prompt) {
  return new Promise(resolve => rl.question(prompt, resolve))
}

async function main() {
  console.log('\n🦁 ZUIO Word Review Dashboard\n')

  try {
    // Load files
    const suggestions = JSON.parse(fs.readFileSync(SUGG_FILE, 'utf8'))
    const existingWords = JSON.parse(fs.readFileSync(WORDS_FILE, 'utf8'))

    const existingWordSet = new Set(existingWords.map(w => w.word.toLowerCase()))

    // Separate pending suggestions
    const pending = suggestions.filter(s => s.status === 'pending')
    const approved = suggestions.filter(s => s.status === 'approved')
    const rejected = suggestions.filter(s => s.status === 'rejected')

    console.log(`📊 Current Status:`)
    console.log(`   Existing words: ${existingWords.length}`)
    console.log(`   Pending review: ${pending.length}`)
    console.log(`   Already approved: ${approved.length}`)
    console.log(`   Rejected: ${rejected.length}\n`)

    if (pending.length === 0) {
      console.log('✅ No pending suggestions! Run crawler.js to fetch new words.\n')
      rl.close()
      return
    }

    // Review each pending suggestion
    console.log(`🔍 Reviewing ${pending.length} pending suggestions...\n`)

    let reviewed = 0
    let newlyApproved = 0

    for (const [idx, sugg] of pending.entries()) {
      console.log(`\n─────────────────────────────────────────────────────`)
      console.log(`[${idx + 1}/${pending.length}] ${sugg.word}`)
      console.log(`─────────────────────────────────────────────────────`)
      console.log(`Category: ${sugg.category}`)
      console.log(`Source: ${sugg.source}`)

      // Check for duplicates
      const isDuplicate = existingWordSet.has(sugg.word.toLowerCase())
      if (isDuplicate) {
        console.log(`⚠️  DUPLICATE of existing word`)
      }

      // Show suggestions for taboo words
      if (sugg.tabooSuggestions && sugg.tabooSuggestions.length > 0) {
        console.log(`\nSuggested taboo words:`)
        sugg.tabooSuggestions.forEach((w, i) => console.log(`  ${i + 1}. ${w}`))
      } else {
        console.log(`\n⚠️  No taboo word suggestions yet`)
      }

      // Ask user decision
      const action = await question(
        `\n[A]pprove / [R]eject / [E]dit / [S]kip? (a/r/e/s): `
      ).then(a => a.toLowerCase()[0])

      if (action === 'a') {
        // Add/edit taboo words
        let taboo = sugg.tabooSuggestions || []

        while (taboo.length < 5) {
          const newWord = await question(
            `Enter taboo word ${taboo.length + 1}/5 (or press Enter to skip): `
          )
          if (!newWord.trim()) break
          taboo.push(newWord.trim())
        }

        if (taboo.length >= 2) {
          sugg.tabooSuggestions = taboo
          sugg.status = 'approved'
          newlyApproved++
          console.log(`✅ Approved with ${taboo.length} taboo words`)
        } else {
          console.log(`⚠️  Need at least 2 taboo words to approve`)
          sugg.status = 'pending'
        }
      } else if (action === 'r') {
        sugg.status = 'rejected'
        console.log(`❌ Rejected`)
      } else if (action === 'e') {
        // Edit taboo words
        let taboo = sugg.tabooSuggestions || []
        console.log(`Current taboo words: ${taboo.join(', ') || 'none'}`)
        const newTaboo = await question(`Enter 5 taboo words (comma-separated): `)
        sugg.tabooSuggestions = newTaboo.split(',').map(w => w.trim()).filter(w => w)
        sugg.status = 'pending'
        console.log(`Updated to: ${sugg.tabooSuggestions.join(', ')}`)
      } else {
        console.log(`⏭️  Skipped`)
      }

      reviewed++
    }

    // Save updated suggestions
    fs.writeFileSync(SUGG_FILE, JSON.stringify(suggestions, null, 2))

    // Summary
    console.log(`\n${'─'.repeat(60)}`)
    console.log(`\n📝 Summary:`)
    const newApproved = suggestions.filter(s => s.status === 'approved').length
    console.log(`   Total approved: ${newApproved}`)
    console.log(`   Newly approved this session: ${newlyApproved}`)
    console.log(`   Saved to: ${SUGG_FILE}`)

    if (newApproved > 0) {
      console.log(`\n✨ Next step:`)
      console.log(`   node import-approved.js`)
    }

    console.log()
    rl.close()
  } catch (err) {
    console.error('❌ Error:', err.message)
    rl.close()
    process.exit(1)
  }
}

main()
