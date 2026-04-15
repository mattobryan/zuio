// src/components/ActiveTurn.jsx
// ─────────────────────────────────────────────────────────────────────────────
// The main gameplay screen.
//
// State machine:
//   idle → (tap START TURN) → running → (timer hits 0) → done
//
// The deck is shuffled once per turn mount (via key prop in App.jsx).
// When the deck runs out, it reshuffles automatically so play never stops.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback } from 'react'
import { COLORS, timerColor, shuffle } from '../lib/design'
import { TimerRing } from './Shared'

const TIMER_DURATION = 60   // seconds

export default function ActiveTurn({ teamName, deck, onTurnEnd }) {

  // ── State ────────────────────────────────────────────────────────────────
  // Shuffle the deck once when this component mounts
  const [cards,      setCards]      = useState(() => shuffle([...deck]))
  const [cardIndex,  setCardIndex]  = useState(0)

  const [timeLeft,   setTimeLeft]   = useState(TIMER_DURATION)
  const [running,    setRunning]    = useState(false)   // has the turn started?
  const [roundScore, setRoundScore] = useState(0)

  // Glow effect on card: null | 'correct' | 'buzz'
  const [glow,       setGlow]       = useState(null)

  const timerRef = useRef(null)

  // ── Timer tick ────────────────────────────────────────────────────────────
  // useCallback so endTurn is stable and doesn't cause re-renders
  const endTurn = useCallback(() => {
    setRunning(false)
    clearInterval(timerRef.current)
    // Collect IDs of all cards that were shown during this turn
    const shownCardIds = cards.slice(0, cardIndex).map(card => card.id)
    // Bubble the final score and shown cards up to App
    onTurnEnd(roundScore, shownCardIds)
  }, [roundScore, onTurnEnd, cards, cardIndex])

  useEffect(() => {
    if (!running) return

    if (timeLeft <= 0) {
      endTurn()
      return
    }

    timerRef.current = setTimeout(
      () => setTimeLeft(t => t - 1),
      1000
    )
    return () => clearTimeout(timerRef.current)
  }, [running, timeLeft, endTurn])

  // ── Card navigation ───────────────────────────────────────────────────────
  function nextCard() {
    setGlow(null)
    setCardIndex(i => {
      // If we've shown every card, reshuffle and restart from the top
      if (i + 1 >= cards.length) {
        setCards(shuffle([...deck]))
        return 0
      }
      return i + 1
    })
  }

  // ── Player actions ────────────────────────────────────────────────────────

  function handleCorrect() {
    setGlow('correct')
    setRoundScore(s => s + 1)
    // Brief visual flash, then advance to next card
    setTimeout(nextCard, 350)
  }

  function handleBuzz() {
    // Deduct 1 point but never go below 0
    setGlow('buzz')
    setRoundScore(s => Math.max(0, s - 1))
    setTimeout(nextCard, 400)
  }

  function handleSkip() {
    // No points gained or lost
    nextCard()
  }

  // ── Derived values ────────────────────────────────────────────────────────
  const card  = cards[cardIndex]
  const tColor = timerColor(timeLeft)

  // Card border/background changes based on last action
  const cardBg = glow === 'correct' ? '#001a05'
               : glow === 'buzz'    ? '#1a0000'
               : COLORS.cardBg

  const cardBorder = glow === 'correct' ? COLORS.green
                   : glow === 'buzz'    ? COLORS.red
                   : COLORS.border

  const catColor = COLORS.cat?.[card?.category] || '#444'

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: '16px 0' }}>

      {/* ── Header: team name + round score ── */}
      <div style={{
        display:        'flex',
        justifyContent: 'space-between',
        alignItems:     'center',
        marginBottom:   16,
      }}>
        <span style={{ color: COLORS.muted, fontSize: 13, fontWeight: 600 }}>
          {teamName}
        </span>
        <div style={{ textAlign: 'right' }}>
          <span style={{ color: COLORS.green, fontSize: 26, fontWeight: 900 }}>
            {roundScore}
          </span>
          <span style={{ color: COLORS.dimmed, fontSize: 11, marginLeft: 4 }}>
            pts this turn
          </span>
        </div>
      </div>

      {/* ── Timer ring ── */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
        <TimerRing seconds={timeLeft} total={TIMER_DURATION} color={tColor} size={80} />
      </div>

      {/* ── Card ── */}
      {card && (
        <div style={{
          background:   cardBg,
          border:       `2px solid ${cardBorder}`,
          borderRadius: 20,
          overflow:     'hidden',
          boxShadow:    glow === 'correct' ? `0 0 40px rgba(0,150,57,0.25)`
                      : glow === 'buzz'    ? `0 0 40px rgba(187,0,0,0.25)`
                      : 'none',
          transition:   'all 0.25s',
          marginBottom: 16,
        }}>
          {/* Category bar */}
          <div style={{
            background:     catColor,
            padding:        '6px 18px',
            display:        'flex',
            justifyContent: 'space-between',
            alignItems:     'center',
          }}>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, color: '#fff' }}>
              {card.category?.toUpperCase()}
            </span>
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{card.id}</span>
          </div>

          {/* Target word — large and prominent */}
          <div style={{ padding: '28px 20px 16px', textAlign: 'center' }}>
            <div style={{
              fontFamily:    "'Bebas Neue', 'Trebuchet MS', sans-serif",
              fontSize:      card.word?.length > 14 ? 28 : 38,
              fontWeight:    900,
              letterSpacing: '-1px',
              textTransform: 'uppercase',
              lineHeight:    1.1,
              color:         '#fff',
            }}>
              {card.word}
            </div>
          </div>

          {/* Red divider — visually separates word from forbidden list */}
          <div style={{ height: 2, background: COLORS.red, margin: '0 20px' }} />

          {/* Forbidden / taboo words */}
          <div style={{
            padding: '14px 20px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: 7,
          }}>
            {(card.taboo || []).map((t, i) => (
              <div key={i} style={{
                background:   COLORS.panel,
                borderRadius: 8,
                padding:      '9px 14px',
                display:      'flex',
                gap:          10,
                alignItems:   'center',
              }}>
                <span style={{ color: COLORS.red, fontWeight: 900, fontSize: 13 }}>✗</span>
                <span style={{
                  fontSize:      14,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  color:         '#aaa',
                }}>
                  {t}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Controls ── */}
      {!running ? (
        // Pre-turn: single big button to start the clock
        <button onClick={() => setRunning(true)} style={{
          width:         '100%',
          padding:       '18px',
          background:    COLORS.green,
          border:        'none',
          borderRadius:  14,
          color:         '#fff',
          fontSize:      18,
          fontWeight:    900,
          letterSpacing: 2,
          cursor:        'pointer',
          boxShadow:     `0 6px 30px ${COLORS.green}44`,
          fontFamily:    'inherit',
        }}>
          ▶ ANZA ZAMU — START TURN
        </button>
      ) : (
        <>
          {/* Correct + Buzz — side by side, large tap targets */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <div style={{ position: 'relative' }}>
              <button onClick={handleCorrect} title="Team guessed correctly — +1 point" style={{
                width:         '100%',
                padding:       22,
                background:    COLORS.green,
                border:        'none',
                borderRadius:  14,
                color:         '#fff',
                fontSize:      30,
                cursor:        'pointer',
                fontWeight:    900,
                boxShadow:     `0 4px 20px ${COLORS.green}44`,
                fontFamily:    'inherit',
              }}>
                ✓
              </button>
              <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 4, textAlign: 'center' }}>
                +1
              </div>
            </div>
            <div style={{ position: 'relative' }}>
              <button onClick={handleBuzz} title="Clue-giver said taboo word — -1 point" style={{
                width:         '100%',
                padding:       22,
                background:    COLORS.red,
                border:        'none',
                borderRadius:  14,
                color:         '#fff',
                fontSize:      30,
                cursor:        'pointer',
                fontWeight:    900,
                boxShadow:     `0 4px 20px ${COLORS.red}44`,
                fontFamily:    'inherit',
              }}>
                ✗
              </button>
              <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 4, textAlign: 'center' }}>
                -1
              </div>
            </div>
          </div>

          {/* Skip — smaller, neutral */}
          <button onClick={handleSkip} title="Skip this word — no penalty, no points" style={{
            width:         '100%',
            padding:       12,
            background:    'transparent',
            border:        `1px solid ${COLORS.border}`,
            borderRadius:  10,
            color:         COLORS.muted,
            fontSize:      13,
            cursor:        'pointer',
            marginBottom:  8,
            fontFamily:    'inherit',
          }}>
            ⏭️ RUKA — Skip (0 pts)
          </button>

          {/* Early end — barely visible */}
          <button onClick={endTurn} style={{
            width:      '100%',
            background: 'none',
            border:     'none',
            color:      COLORS.dimmed,
            fontSize:   11,
            cursor:     'pointer',
            padding:    6,
            fontFamily: 'inherit',
          }}>
            Maliza zamu mapema — End turn early
          </button>
        </>
      )}
    </div>
  )
}
