// src/components/Shared.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Reusable UI primitives used across multiple screens.
// Keep these small and pure — no game logic here.
// ─────────────────────────────────────────────────────────────────────────────

import { COLORS, styles } from '../lib/design'

// ── Primary button ────────────────────────────────────────────────────────
export function Btn({ color = COLORS.green, onClick, children, disabled, small }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...styles.btn(color, disabled),
        padding: small ? '12px' : '16px',
        fontSize: small ? 13 : 16,
      }}
    >
      {children}
    </button>
  )
}

// ── Back button (top-left arrow) ──────────────────────────────────────────
export function BackBtn({ onClick, label = '← Rudi' }) {
  return (
    <button onClick={onClick} style={{
      background:  'none',
      border:      'none',
      color:       COLORS.muted,
      fontSize:    14,
      cursor:      'pointer',
      padding:     '0 0 20px',
      display:     'block',
      fontFamily:  'inherit',
    }}>
      {label}
    </button>
  )
}

// ── Section heading ───────────────────────────────────────────────────────
export function Heading({ children, sub }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-1px', margin: 0 }}>
        {children}
      </h2>
      {sub && <p style={{ color: COLORS.muted, fontSize: 13, marginTop: 4 }}>{sub}</p>}
    </div>
  )
}

// ── Small category badge ──────────────────────────────────────────────────
export function CatTag({ category, color }) {
  return (
    <span style={{
      background:    color || COLORS.muted,
      borderRadius:  20,
      padding:       '3px 10px',
      fontSize:      10,
      fontWeight:    700,
      letterSpacing: 1,
      color:         '#fff',
      textTransform: 'uppercase',
    }}>
      {category?.split(' ')[0]}
    </span>
  )
}

// ── SVG timer ring ────────────────────────────────────────────────────────
export function TimerRing({ seconds, total, color, size = 80 }) {
  const r    = (size / 2) - 6
  const circ = 2 * Math.PI * r
  const pct  = seconds / total
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background track */}
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={COLORS.panel} strokeWidth={5} />
        {/* Animated progress */}
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={5}
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s' }} />
      </svg>
      {/* Number in the centre */}
      <div style={{
        position:       'absolute',
        inset:          0,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        fontSize:       Math.floor(size * 0.3),
        fontWeight:     900,
        color,
      }}>
        {seconds}
      </div>
    </div>
  )
}

// ── Score row for scoreboard ──────────────────────────────────────────────
export function ScoreRow({ name, score, highlight, isLast }) {
  return (
    <div style={{
      display:        'flex',
      justifyContent: 'space-between',
      alignItems:     'center',
      padding:        '12px 0',
      borderBottom:   isLast ? 'none' : `1px solid ${COLORS.border}`,
    }}>
      <span style={{
        fontWeight: highlight ? 700 : 400,
        fontSize:   16,
        color:      highlight ? COLORS.white : COLORS.muted,
      }}>
        {name}
      </span>
      <span style={{
        fontSize:   28,
        fontWeight: 900,
        color:      highlight ? COLORS.green : COLORS.dimmed,
      }}>
        {score}
      </span>
    </div>
  )
}
