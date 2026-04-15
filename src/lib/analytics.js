// src/lib/analytics.js
// ─────────────────────────────────────────────────────────────────────────────
// Game analytics and session tracking — saves results to Supabase
// ─────────────────────────────────────────────────────────────────────────────

import { supabase } from './supabase'

// ── Save complete game session with all word usage data ─────────────────────
export async function saveGameSession(sessionData) {
  try {
    const {
      team1Name,
      team2Name,
      team1Score,
      team2Score,
      targetScore,
      categoryFilter,
      totalRounds,
      durationSecs,
      wordUsageData,  // Array of { wordId, word, category, teamName, action }
    } = sessionData

    // Determine winner
    const winner = team1Score > team2Score ? team1Name : team2Score > team1Score ? team2Name : 'Tie'

    // 1. Insert game session
    const { data: gameSession, error: sessionError } = await supabase
      .from('game_sessions')
      .insert({
        team1_name: team1Name,
        team2_name: team2Name,
        team1_score: team1Score,
        team2_score: team2Score,
        winner,
        target_score: targetScore,
        category_filter: categoryFilter,
        total_rounds: totalRounds,
        duration_secs: durationSecs,
      })
      .select()

    if (sessionError) {
      console.warn('Failed to save game session:', sessionError)
      return null
    }

    const sessionId = gameSession[0]?.id

    // 2. Insert word usage records
    if (sessionId && wordUsageData && wordUsageData.length > 0) {
      const wordUsageRecords = wordUsageData.map(usage => ({
        session_id: sessionId,
        word_id: usage.wordId,
        word: usage.word,
        category: usage.category,
        team_shown_to: usage.teamName,
        action: usage.action,  // 'correct', 'buzz', 'skip'
      }))

      const { error: usageError } = await supabase
        .from('word_usage')
        .insert(wordUsageRecords)

      if (usageError) {
        console.warn('Failed to save word usage data:', usageError)
      }
    }

    return gameSession[0]
  } catch (err) {
    console.error('Error saving game session:', err)
    return null
  }
}

// ── Get word performance summary ─────────────────────────────────────────────
export async function getWordPerformance(wordId) {
  try {
    const { data, error } = await supabase
      .from('word_performance')
      .select('*')
      .eq('id', wordId)
      .single()

    if (error) {
      console.warn('Failed to fetch word performance:', error)
      return null
    }

    return data
  } catch (err) {
    console.error('Error fetching word performance:', err)
    return null
  }
}

// ── Get all game sessions (for admin dashboard) ──────────────────────────────
export async function getAllGameSessions(limit = 50) {
  try {
    const { data, error } = await supabase
      .from('game_sessions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.warn('Failed to fetch game sessions:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error fetching game sessions:', err)
    return []
  }
}

// ── Get session details with all word usage ──────────────────────────────────
export async function getSessionDetails(sessionId) {
  try {
    const { data: session, error: sessionError } = await supabase
      .from('game_sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (sessionError) {
      console.warn('Failed to fetch session:', sessionError)
      return null
    }

    const { data: wordUsage, error: usageError } = await supabase
      .from('word_usage')
      .select('*')
      .eq('session_id', sessionId)

    if (usageError) {
      console.warn('Failed to fetch word usage for session:', usageError)
    }

    return {
      ...session,
      wordUsage: wordUsage || [],
    }
  } catch (err) {
    console.error('Error fetching session details:', err)
    return null
  }
}

// ── Get word usage statistics ────────────────────────────────────────────────
export async function getWordStats(days = 7) {
  try {
    const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

    const { data, error } = await supabase
      .from('word_performance')
      .select('*')
      .gte('last_used', sinceDate)
      .order('total_times_used', { ascending: false })

    if (error) {
      console.warn('Failed to fetch word stats:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error fetching word stats:', err)
    return []
  }
}
