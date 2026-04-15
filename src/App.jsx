// src/App.jsx
// ─────────────────────────────────────────────────────────────────────────────
// ZUIO — Root component.
// Manages top-level screen routing and all shared game state.
//
// Screen flow:
//   home → setup → preturn → activeturn → turnsummary → (loop or gameover)
//   home → howtoplay
//   home → adminlogin → admin
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { useWords }  from './hooks/useWords'
import { COLORS, shuffle } from './lib/design'
import { saveGameSession } from './lib/analytics'

// Screen components
import Home        from './components/Home'
import HowToPlay   from './components/HowToPlay'
import Setup       from './components/Setup'
import PreTurn     from './components/PreTurn'
import ActiveTurn  from './components/ActiveTurn'
import TurnSummary from './components/TurnSummary'
import GameOver    from './components/GameOver'
import AdminLogin  from './components/AdminLogin'
import Admin       from './components/Admin'

// Admin password from environment variables
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'zuio-admin-2024'

export default function App() {
  // ── Routing ──────────────────────────────────────────────────────────────
  const [screen, setScreen] = useState('home')
  // Possible values: home | howtoplay | setup | preturn | activeturn |
  //                  turnsummary | gameover | adminlogin | admin

  // ── Language ─────────────────────────────────────────────────────────────
  const [lang, setLang] = useState('en')  // 'en' or 'sw'

  // ── Word bank (loaded from Supabase or cache) ─────────────────────────────
  const { words, loading, source } = useWords()

  // ── Game state ────────────────────────────────────────────────────────────
  const [gameConfig,   setGameConfig]   = useState(null)
  // gameConfig = { t1: string, t2: string, target: number, catFilter: string }

  const [currentTeam,  setCurrentTeam]  = useState(0)   // 0 or 1
  const [scores,       setScores]       = useState({})   // { teamName: points }
  const [round,        setRound]        = useState(1)
  const [lastScore,    setLastScore]    = useState(0)    // score from most recent turn
  const [isGameOver,   setIsGameOver]   = useState(false)
  const [adminAuthed,  setAdminAuthed]  = useState(false)
  const [usedWordIds,  setUsedWordIds]  = useState([])  // Track used words in session
  const [wordUsageData, setWordUsageData] = useState([])  // Track word performance metrics
  
  // Session cache — persisted to localStorage
  const [sessionData,  setSessionData]  = useState(null)  // { screen, gameConfig, scores, round, currentTeam, usedWordIds, timestamp }

  // ── Derived values ────────────────────────────────────────────────────────
  const teamName = gameConfig
    ? (currentTeam === 0 ? gameConfig.t1 : gameConfig.t2)
    : ''

  // Filtered + shuffled deck for the current game (excluding already-used words in this session)
  const activeDeck = gameConfig
    ? shuffle(
        (gameConfig.catFilter === 'All'
          ? words
          : words.filter(w => w.category === gameConfig.catFilter)
        ).filter(w => !usedWordIds.includes(w.id))  // Exclude already-used words
      )
    : []

  // ── Load session from cache on mount ──────────────────────────────────────
  useEffect(() => {
    const saved = loadSessionFromCache()
    if (saved) {
      setSessionData(saved)
    }
  }, [])

  // ── Game lifecycle handlers ───────────────────────────────────────────────

  // Called when resuming a saved session from Home screen
  function handleResumeSession() {
    if (!sessionData) return
    
    setGameConfig(sessionData.gameConfig)
    setScores(sessionData.scores)
    setCurrentTeam(sessionData.currentTeam)
    setRound(sessionData.round)
    setUsedWordIds(sessionData.usedWordIds)
    setScreen(sessionData.screen)
  }

  // Called from Setup when player hits "Start Game"
  function handleStartGame(config) {
    setGameConfig(config)
    setCurrentTeam(0)
    setScores({ [config.t1]: 0, [config.t2]: 0 })
    setRound(1)
    setIsGameOver(false)
    setUsedWordIds([])
    setWordUsageData([])
    saveSessionToCache({
      screen: 'preturn',
      gameConfig: config,
      scores: { [config.t1]: 0, [config.t2]: 0 },
      round: 1,
      currentTeam: 0,
      usedWordIds: [],
    })
    setScreen('preturn')
  }

  // Called from ActiveTurn when the 60s timer expires
  function handleTurnEnd(score, usedCardIds = []) {
    const team       = currentTeam === 0 ? gameConfig.t1 : gameConfig.t2
    const newScores  = { ...scores, [team]: scores[team] + score }
    const newUsedIds = [...usedWordIds, ...usedCardIds]

    // Track which words were used this turn (for analytics)
    const cardsUsedThisTurn = activeDeck.filter(card => usedCardIds.includes(card.id))
    const newWordUsageData = [
      ...wordUsageData,
      ...cardsUsedThisTurn.map(card => ({
        wordId: card.id,
        word: card.word,
        category: card.category,
        teamName: team,
        action: null,  // TODO: track action per card when implemented
      }))
    ]

    setScores(newScores)
    setLastScore(score)
    setUsedWordIds(newUsedIds)
    setWordUsageData(newWordUsageData)

    // Check if this team has hit or passed the target
    const gameOver = newScores[team] >= gameConfig.target
    setIsGameOver(gameOver)
    
    // Save session state
    saveSessionToCache({
      screen: 'turnsummary',
      gameConfig,
      scores: newScores,
      round,
      currentTeam,
      usedWordIds: newUsedIds,
    })
    
    setScreen('turnsummary')
  }

  // Called from TurnSummary "Next Turn" button
  function handleNextTurn() {
    if (isGameOver) {
      // Game ended — save results to Supabase and clear session cache
      const team1Name = gameConfig.t1
      const team2Name = gameConfig.t2
      const team1Score = scores[team1Name]
      const team2Score = scores[team2Name]

      // Save to analytics (fire and forget)
      saveGameSession({
        team1Name,
        team2Name,
        team1Score,
        team2Score,
        targetScore: gameConfig.target,
        categoryFilter: gameConfig.catFilter,
        totalRounds: round,
        durationSecs: null, // TODO: track duration if needed
        wordUsageData,
      }).catch(err => console.warn('Analytics save failed (non-critical):', err))

      clearSessionCache()
      setScreen('gameover')
      return
    }
    
    // Alternate teams; increment round after both teams have played
    const nextTeam = (currentTeam + 1) % 2
    const newRound = nextTeam === 0 ? round + 1 : round
    
    setCurrentTeam(nextTeam)
    if (nextTeam === 0) setRound(newRound)
    
    // Save session state
    saveSessionToCache({
      screen: 'preturn',
      gameConfig,
      scores,
      round: newRound,
      currentTeam: nextTeam,
      usedWordIds,
    })
    
    setScreen('preturn')
  }

  // ── Session cache helpers ─────────────────────────────────────────────────
  function saveSessionToCache(sessionState) {
    try {
      localStorage.setItem('zuio_session', JSON.stringify({
        ...sessionState,
        timestamp: Date.now(),
      }))
    } catch (err) {
      console.warn('Failed to save session:', err)
    }
  }

  function loadSessionFromCache() {
    try {
      const stored = localStorage.getItem('zuio_session')
      if (stored) {
        const session = JSON.parse(stored)
        // Only restore if session is less than 24 hours old
        if (Date.now() - session.timestamp < 24 * 60 * 60 * 1000) {
          return session
        }
      }
    } catch (err) {
      console.warn('Failed to load session:', err)
    }
    return null
  }

  function clearSessionCache() {
    try {
      localStorage.removeItem('zuio_session')
    } catch (err) {
      console.warn('Failed to clear session:', err)
    }
  }

  // ── Admin login ───────────────────────────────────────────────────────────
  function handleAdminLogin(password) {
    if (password === ADMIN_PASSWORD) {
      setAdminAuthed(true)
      setScreen('admin')
      return true
    }
    return false
  }

  // ── Offline/loading indicator ─────────────────────────────────────────────
  const offlineBanner = source === 'cache' || source === 'seed'

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight:      '100vh',
      background:     COLORS.black,
      // Subtle diagonal grid using Kenyan flag colours
      backgroundImage: `
        repeating-linear-gradient(45deg, transparent, transparent 60px,
          rgba(0,150,57,0.025) 60px, rgba(0,150,57,0.025) 61px),
        repeating-linear-gradient(-45deg, transparent, transparent 60px,
          rgba(187,0,0,0.025) 60px, rgba(187,0,0,0.025) 61px)
      `,
    }}>
      {/* Offline notice banner */}
      {offlineBanner && (
        <div style={{
          background: '#1a1200', borderBottom: `1px solid #443000`,
          padding: '6px 16px', textAlign: 'center',
          fontSize: 11, color: '#886600', letterSpacing: 1,
        }}>
          ⚡ PLAYING OFFLINE — words may not be fully updated
        </div>
      )}

      {/* All screens rendered here — only one shown at a time */}
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '0 18px' }}>

        {screen === 'home' && (
          <Home
            wordCount={words.length}
            loading={loading}
            onPlay={()  => setScreen('setup')}
            onHow={()   => setScreen('howtoplay')}
            onAdmin={()  => setScreen(adminAuthed ? 'admin' : 'adminlogin')}
            lang={lang}
            onLangChange={setLang}
            hasSession={!!sessionData}
            onResumeSession={handleResumeSession}
          />
        )}

        {screen === 'howtoplay' && (
          <HowToPlay onBack={() => setScreen('home')} lang={lang} />
        )}

        {screen === 'setup' && (
          <Setup
            words={words}
            onBack={()      => setScreen('home')}
            onStart={config => handleStartGame(config)}
          />
        )}

        {screen === 'preturn' && gameConfig && (
          <PreTurn
            teamName={teamName}
            scores={scores}
            round={round}
            target={gameConfig.target}
            onReady={() => setScreen('activeturn')}
          />
        )}

        {screen === 'activeturn' && gameConfig && (
          <ActiveTurn
            key={`${currentTeam}-${round}`}  // remount fresh each turn
            teamName={teamName}
            deck={activeDeck}
            onTurnEnd={handleTurnEnd}
          />
        )}

        {screen === 'turnsummary' && gameConfig && (
          <TurnSummary
            teamName={teamName}
            roundScore={lastScore}
            scores={scores}
            target={gameConfig.target}
            isGameOver={isGameOver}
            onNext={handleNextTurn}
            lang={lang}
          />
        )}

        {screen === 'gameover' && (
          <GameOver
            scores={scores}
            onPlayAgain={() => setScreen('home')}
            lang={lang}
          />
        )}

        {screen === 'adminlogin' && (
          <AdminLogin
            onBack={()   => setScreen('home')}
            onLogin={pw  => handleAdminLogin(pw)}
          />
        )}

        {screen === 'admin' && (
          <Admin
            words={words}
            onBack={() => setScreen('home')}
          />
        )}

      </div>
    </div>
  )
}
