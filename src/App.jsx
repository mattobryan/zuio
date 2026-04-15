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

import { useState } from 'react'
import { useWords }  from './hooks/useWords'
import { COLORS, shuffle } from './lib/design'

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

  // ── Derived values ────────────────────────────────────────────────────────
  const teamName = gameConfig
    ? (currentTeam === 0 ? gameConfig.t1 : gameConfig.t2)
    : ''

  // Filtered + shuffled deck for the current game
  const activeDeck = gameConfig
    ? shuffle(
        gameConfig.catFilter === 'All'
          ? words
          : words.filter(w => w.category === gameConfig.catFilter)
      )
    : []

  // ── Game lifecycle handlers ───────────────────────────────────────────────

  // Called from Setup when player hits "Start Game"
  function handleStartGame(config) {
    setGameConfig(config)
    setCurrentTeam(0)
    setScores({ [config.t1]: 0, [config.t2]: 0 })
    setRound(1)
    setIsGameOver(false)
    setScreen('preturn')
  }

  // Called from ActiveTurn when the 60s timer expires
  function handleTurnEnd(score) {
    const team       = currentTeam === 0 ? gameConfig.t1 : gameConfig.t2
    const newScores  = { ...scores, [team]: scores[team] + score }

    setScores(newScores)
    setLastScore(score)

    // Check if this team has hit or passed the target
    const gameOver = newScores[team] >= gameConfig.target
    setIsGameOver(gameOver)
    setScreen('turnsummary')
  }

  // Called from TurnSummary "Next Turn" button
  function handleNextTurn() {
    if (isGameOver) {
      setScreen('gameover')
      return
    }
    // Alternate teams; increment round after both teams have played
    const nextTeam = (currentTeam + 1) % 2
    setCurrentTeam(nextTeam)
    if (nextTeam === 0) setRound(r => r + 1)
    setScreen('preturn')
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
          />
        )}

        {screen === 'howtoplay' && (
          <HowToPlay onBack={() => setScreen('home')} />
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
          />
        )}

        {screen === 'gameover' && (
          <GameOver
            scores={scores}
            onPlayAgain={() => setScreen('home')}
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
