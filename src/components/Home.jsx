// src/components/Home.jsx
import { COLORS } from '../lib/design'

export default function Home({ wordCount, loading, onPlay, onHow, onAdmin }) {
  return (
    <div style={{ textAlign: 'center', padding: '56px 0 40px' }}>

      {/* Lion emoji as logo */}
      <div style={{ fontSize: 60, marginBottom: 8 }}>🦁</div>

      {/* Title with Kenyan flag gradient */}
      <h1 style={{
        fontFamily:            "'Bebas Neue', 'Trebuchet MS', sans-serif",
        fontSize:              64,
        fontWeight:            900,
        letterSpacing:         '-2px',
        lineHeight:            0.9,
        marginBottom:          10,
        background:            `linear-gradient(150deg, ${COLORS.green} 0%, #fff 50%, ${COLORS.red} 100%)`,
        WebkitBackgroundClip:  'text',
        WebkitTextFillColor:   'transparent',
      }}>
        ZUIO
      </h1>

      {/* Swahili tagline — "Say it without the forbidden words" */}
      <p style={{ color: COLORS.muted, fontSize: 13, letterSpacing: 3, marginBottom: 6 }}>
        SEMA BILA MANENO MARUFUKU
      </p>
      <p style={{ color: '#222', fontSize: 12, marginBottom: 48 }}>
        {loading ? 'Inapakia maneno...' : `${wordCount} maneno kwenye deck`}
      </p>

      {/* Navigation buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

        <button onClick={onPlay} style={{
          padding:       '18px',
          background:    COLORS.green,
          border:        'none',
          borderRadius:  14,
          color:         '#fff',
          fontSize:      18,
          fontWeight:    900,
          letterSpacing: 2,
          cursor:        'pointer',
          boxShadow:     `0 6px 30px ${COLORS.green}55`,
          fontFamily:    'inherit',
        }}>
          ▶ CHEZA — PLAY
        </button>

        <button onClick={onHow} style={{
          padding:       '15px',
          background:    '#141414',
          border:        '1px solid #222',
          borderRadius:  12,
          color:         '#aaa',
          fontSize:      15,
          fontWeight:    700,
          cursor:        'pointer',
          fontFamily:    'inherit',
        }}>
          📖 JINSI YA KUCHEZA — HOW TO PLAY
        </button>

      </div>

      {/* Admin link — small and unobtrusive */}
      <button onClick={onAdmin} style={{
        background:    'none',
        border:        'none',
        color:         '#2a2a2a',
        fontSize:      11,
        letterSpacing: 2,
        cursor:        'pointer',
        marginTop:     40,
        padding:       '8px 0',
        fontFamily:    'inherit',
      }}>
        🔐 ADMIN
      </button>

      {/* Footer */}
      <p style={{ color: '#1a1a1a', fontSize: 10, marginTop: 8, letterSpacing: 1 }}>
        ZUIO v1.0 · MADE IN NAIROBI 🇰🇪
      </p>

    </div>
  )
}
