// src/components/Home.jsx
import { useState } from 'react'
import { COLORS } from '../lib/design'

export default function Home({ wordCount, loading, onPlay, onHow, onAdmin, lang, onLangChange, hasSession, onResumeSession }) {
  const [lionClicks, setLionClicks] = useState(0)

  function handleLionClick() {
    const newClicks = lionClicks + 1
    setLionClicks(newClicks)
    
    // 5 clicks = unlock admin
    if (newClicks === 5) {
      setLionClicks(0)
      onAdmin()
    }
    
    // Reset counter if 3 seconds pass without click
    setTimeout(() => setLionClicks(0), 3000)
  }

  return (
    <div style={{ textAlign: 'center', padding: '56px 0 40px' }}>

      {/* Language toggle — top right */}
      <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 8 }}>
        <button onClick={() => onLangChange('en')} style={{
          padding: '6px 12px',
          background: lang === 'en' ? COLORS.green : '#1a1a1a',
          border: `1px solid ${lang === 'en' ? COLORS.green : '#222'}`,
          borderRadius: 6,
          color: lang === 'en' ? '#fff' : COLORS.muted,
          fontSize: 11,
          fontWeight: 700,
          cursor: 'pointer',
          fontFamily: 'inherit',
          transition: 'all 0.2s',
        }}>
          EN
        </button>
        <button onClick={() => onLangChange('sw')} style={{
          padding: '6px 12px',
          background: lang === 'sw' ? COLORS.red : '#1a1a1a',
          border: `1px solid ${lang === 'sw' ? COLORS.red : '#222'}`,
          borderRadius: 6,
          color: lang === 'sw' ? '#fff' : COLORS.muted,
          fontSize: 11,
          fontWeight: 700,
          cursor: 'pointer',
          fontFamily: 'inherit',
          transition: 'all 0.2s',
        }}>
          SW
        </button>
      </div>

      {/* Lion emoji as logo — clickable for secret admin access */}
      <div 
        onClick={handleLionClick}
        style={{ 
          fontSize: 60, 
          marginBottom: 8, 
          cursor: 'pointer',
          opacity: lionClicks > 0 ? 0.7 : 1,
          transition: 'opacity 0.2s',
          userSelect: 'none'
        }}
      >
        🦁
      </div>
      {lionClicks > 0 && lionClicks < 5 && (
        <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>
          {5 - lionClicks} more click{5 - lionClicks !== 1 ? 's' : ''}...
        </div>
      )}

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
        {hasSession && (
          <button onClick={onResumeSession} style={{
            padding:       '15px',
            background:    COLORS.gold,
            border:        'none',
            borderRadius:  12,
            color:         '#000',
            fontSize:      15,
            fontWeight:    700,
            cursor:        'pointer',
            boxShadow:     `0 4px 20px ${COLORS.gold}44`,
            fontFamily:    'inherit',
          }}>
            ⏮️ ENDELEA MCHEZO — CONTINUE GAME
          </button>
        )}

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

      {/* Footer */}
      <p style={{ color: '#1a1a1a', fontSize: 10, marginTop: 32, letterSpacing: 1 }}>
        ZUIO v1.0 · MADE IN NAIROBI 🇰🇪
      </p>

    </div>
  )
}
