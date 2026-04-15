// src/components/PreTurn.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Shown between turns so the previous team cannot see the next card.
// Player passes the device and taps "Ready" to reveal their turn.
// ─────────────────────────────────────────────────────────────────────────────

import { COLORS } from '../lib/design'
import { Btn, ScoreRow } from './Shared'

export default function PreTurn({ teamName, scores, round, target, onReady }) {
  const teams   = Object.entries(scores)
  const topScore = Math.max(...Object.values(scores))

  return (
    <div style={{ textAlign: 'center', padding: '60px 0' }}>

      {/* Instruction to pass device */}
      <p style={{ color: '#3a3a3a', fontSize: 13, marginBottom: 20 }}>
        Pass phone to <strong style={{ color: COLORS.gold }}>{teamName}</strong>
      </p>

      {/* Prompt — START TURN (moved to top) */}
      <p style={{ color: COLORS.gold, fontSize: 14, letterSpacing: 3, marginBottom: 10, fontWeight: 700 }}>
        ANZA ZAMU — START TURN
      </p>

      {/* Active team name (emphasized) */}
      <h2 style={{ fontSize: 42, fontWeight: 900, color: COLORS.green, marginBottom: 8 }}>
        {teamName}
      </h2>
      <p style={{ color: COLORS.muted, fontSize: 13, marginBottom: 36 }}>
        Round {round}
      </p>

      {/* Scoreboard */}
      <div style={{
        background:    COLORS.cardBg,
        borderRadius:  16,
        padding:       '4px 20px 16px',
        marginBottom:  28,
      }}>
        {teams.map(([name, score], i) => (
          <ScoreRow
            key={name}
            name={name}
            score={score}
            highlight={name === teamName}
            isLast={i === teams.length - 1}
          />
        ))}

        {/* Progress bar toward target */}
        <div style={{ marginTop: 12 }}>
          <div style={{ height: 4, background: '#1a1a1a', borderRadius: 4 }}>
            <div style={{
              height:     '100%',
              borderRadius: 4,
              background:   COLORS.green,
              width:        `${Math.min(100, (topScore / target) * 100)}%`,
              transition:   'width 0.5s',
            }} />
          </div>
          <p style={{ color: '#2a2a2a', fontSize: 11, marginTop: 5 }}>
            First to {target} points wins
          </p>
        </div>
      </div>

      <Btn onClick={onReady} style={{ background: COLORS.green }}>
        NIKO TAYARI — I'M READY →
      </Btn>
    </div>
  )
}
