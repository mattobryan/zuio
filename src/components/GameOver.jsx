// src/components/GameOver.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Final screen — announces the winner, shows the full scoreboard,
// and offers a "Play Again" button back to Home.
// ─────────────────────────────────────────────────────────────────────────────

import { COLORS } from '../lib/design'
import { Btn } from './Shared'

export default function GameOver({ scores, onPlayAgain, lang = 'en' }) {

  // Sort teams by score descending so the winner is always first
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
  const tied   = sorted.length > 1 && sorted[0][1] === sorted[1][1]
  const winner = sorted[0][0]

  // Medal emojis for top spots
  const medals = ['🥇', '🥈', '🥉']

  return (
    <div style={{ textAlign: 'center', padding: '56px 0' }}>

      {/* Trophy or shake icon */}
      <div style={{ fontSize: 64, marginBottom: 12 }}>
        {tied ? '🤝' : '🏆'}
      </div>

      {/* Winner announcement */}
      <h2 style={{ fontSize: 36, fontWeight: 900, letterSpacing: '-1px', marginBottom: 6 }}>
        {tied ? 'SARE!' : winner}
      </h2>
      <p style={{
        color:         tied ? COLORS.muted : COLORS.green,
        fontSize:      16,
        marginBottom:  36,
        fontWeight:    700,
      }}>
        {tied
          ? (lang === 'sw' ? 'Sare — cheza sudden death ili kuamua!' : 'Draw — play a sudden death round to decide!')
          : (lang === 'sw' ? 'WAMESHINDA! HONGERA! 🇰🇪' : 'THEY WIN! CONGRATULATIONS! 🇰🇪')
        }
      </p>

      {/* Final scoreboard */}
      <div style={{
        background:    COLORS.cardBg,
        borderRadius:  16,
        padding:       '4px 20px 16px',
        marginBottom:  28,
      }}>
        {sorted.map(([name, score], i) => (
          <div key={name} style={{
            display:        'flex',
            justifyContent: 'space-between',
            alignItems:     'center',
            padding:        '14px 0',
            borderBottom:   i < sorted.length - 1 ? `1px solid ${COLORS.border}` : 'none',
          }}>
            <span style={{ fontSize: 18, fontWeight: 700 }}>
              {medals[i] || '·'} {name}
            </span>
            <span style={{
              fontSize:   30,
              fontWeight: 900,
              // Gold for first place, dimmed for the rest
              color: i === 0 ? '#FFD600' : COLORS.muted,
            }}>
              {score}
            </span>
          </div>
        ))}
      </div>

      <Btn color={COLORS.green} onClick={onPlayAgain}>
        {lang === 'sw' ? 'CHEZA TENA' : 'PLAY AGAIN'}
      </Btn>

    </div>
  )
}
