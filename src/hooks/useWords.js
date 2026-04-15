// src/hooks/useWords.js
// ─────────────────────────────────────────────────────────────────────────────
// Custom hook that loads the word bank.
//
// Strategy (graceful degradation):
//   1. Try to load from Supabase (real-time, always current)
//   2. If Supabase is unreachable, fall back to localStorage cache
//   3. If cache is empty, fall back to the bundled seed JSON
//
// This means the game works OFFLINE after the first load — critical
// for Kenyan players with variable connectivity.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import SEED_WORDS from '../data/words.json'

const CACHE_KEY   = 'zuio-words-v1'      // localStorage key
const CACHE_TTL   = 1000 * 60 * 30       // 30 minutes cache lifetime

export function useWords() {
  const [words,   setWords]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [source,  setSource]  = useState('loading') // 'supabase' | 'cache' | 'seed'

  useEffect(() => {
    loadWords()
  }, [])

  async function loadWords() {
    // ── Step 1: Show cached words immediately for instant startup ──────────
    const cached = getCachedWords()
    if (cached) {
      setWords(cached)
      setLoading(false)
      setSource('cache')
    } else {
      // No cache — show seed words while we wait for Supabase
      setWords(SEED_WORDS)
      setSource('seed')
    }

    // ── Step 2: Fetch fresh words from Supabase in the background ──────────
    try {
      const { data, error: sbError } = await supabase
        .from('words')
        .select('*')
        .eq('active', true)
        .order('category')

      if (sbError) throw sbError

      if (data && data.length > 0) {
        setWords(data)
        setSource('supabase')
        cacheWords(data)         // Save to localStorage for offline use
      }
    } catch (err) {
      // Supabase unreachable — stick with cached or seed words
      console.warn('Supabase unavailable, using offline data:', err.message)
      setError('offline')
    } finally {
      setLoading(false)
    }
  }

  // ── Cache helpers ──────────────────────────────────────────────────────────

  function getCachedWords() {
    try {
      const raw = localStorage.getItem(CACHE_KEY)
      if (!raw) return null
      const { words: w, timestamp } = JSON.parse(raw)
      // Invalidate cache if older than TTL
      if (Date.now() - timestamp > CACHE_TTL) return null
      return w
    } catch {
      return null
    }
  }

  function cacheWords(w) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        words: w,
        timestamp: Date.now(),
      }))
    } catch {
      // localStorage might be full — ignore silently
    }
  }

  return { words, loading, error, source }
}
