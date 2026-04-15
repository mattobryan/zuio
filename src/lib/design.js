// src/lib/design.js
// ─────────────────────────────────────────────────────────────────────────────
// Design system tokens — single source of truth for all colours, spacing,
// and shared UI helper functions.
// ─────────────────────────────────────────────────────────────────────────────

// ── Colour Palette (Kenyan flag) ───────────────────────────────────────────
export const COLORS = {
  green:   '#009639',   // Kenyan flag green — correct states, success, scores
  red:     '#BB0000',   // Kenyan flag red   — taboo words, violations, danger
  black:   '#0a0a0a',   // Deep background
  cardBg:  '#141414',   // Card surface
  panel:   '#1a1a1a',   // Input / panel background
  border:  '#252525',   // Subtle borders
  muted:   '#666666',   // Muted text
  dimmed:  '#333333',   // Very muted text
  white:   '#FFFFFF',

  // Timer colours — green → amber → red as time runs out
  timerSafe:    '#009639',
  timerWarning: '#FFD600',
  timerDanger:  '#BB0000',

  // Category accent colours
  cat: {
    'Food & Drink':          '#E65100',
    'Places & Landmarks':    '#1565C0',
    'People & Personalities':'#6A1B9A',
    'Culture & Traditions':  '#2E7D32',
    'Politics & History':    '#B71C1C',
    'Slang & Language':      '#F9A825',
  },
}

// ── Categories ─────────────────────────────────────────────────────────────
export const CATEGORIES = Object.keys(COLORS.cat)

// ── Shared style objects ───────────────────────────────────────────────────
export const styles = {
  // Standard text input
  input: {
    width:        '100%',
    background:   COLORS.panel,
    border:       `1px solid ${COLORS.border}`,
    borderRadius: 10,
    padding:      '13px 16px',
    color:        COLORS.white,
    fontSize:     15,
    marginBottom: 10,
    boxSizing:    'border-box',
    outline:      'none',
    fontFamily:   'inherit',
  },

  // Full-width button
  btn: (bg, disabled) => ({
    width:        '100%',
    padding:      '16px',
    background:   disabled ? COLORS.panel : bg,
    border:       disabled ? `1px solid ${COLORS.border}` : 'none',
    borderRadius: 12,
    color:        disabled ? COLORS.dimmed : COLORS.white,
    fontSize:     16,
    fontWeight:   900,
    letterSpacing: 1,
    cursor:       disabled ? 'not-allowed' : 'pointer',
    boxShadow:    disabled ? 'none' : `0 4px 20px ${bg}55`,
    fontFamily:   'inherit',
    transition:   'transform 0.1s, box-shadow 0.1s',
  }),
}

// ── Fisher-Yates shuffle ───────────────────────────────────────────────────
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ── Timer colour based on seconds remaining ────────────────────────────────
export function timerColor(seconds) {
  if (seconds > 20) return COLORS.timerSafe
  if (seconds > 10) return COLORS.timerWarning
  return COLORS.timerDanger
}
