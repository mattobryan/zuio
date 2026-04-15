// src/lib/design.js
// ─────────────────────────────────────────────────────────────────────────────
// Design system tokens — single source of truth for all colours, spacing,
// and shared UI helper functions.
// ─────────────────────────────────────────────────────────────────────────────

// ── Colour Palette (Kenyan Flag 🇰🇪) ─────────────────────────────────────
// Black, Red, Green, White, Yellow
export const COLORS = {
  // Primary Kenyan flag colors (vibrant)
  green:   '#00A854',   // Kenyan flag green — success, correct, positive
  red:     '#CE1126',   // Kenyan flag red   — warning, taboo, danger
  gold:    '#FDD835',   // Kenyan flag gold  — accents, highlights, energy
  black:   '#0a0a0a',   // Deep background
  white:   '#FFFFFF',   // Pure white

  // Surfaces
  cardBg:  '#141414',   // Card surface
  panel:   '#1a1a1a',   // Input / panel background
  border:  '#252525',   // Subtle borders

  // Text
  muted:   '#888888',   // Muted text
  dimmed:  '#333333',   // Very muted text

  // Timer colours — green → gold → red as time runs out
  timerSafe:    '#00A854',
  timerWarning: '#FDD835',
  timerDanger:  '#CE1126',

  // Category accent colours (Kenyan themes)
  cat: {
    'Food & Drink':          '#FF6F00',  // Orange - food energy
    'Places & Landmarks':    '#00838F',  // Teal - nature/landscape
    'People & Personalities':'#7B1FA2',  // Purple - vibrant
    'Culture & Traditions':  '#00A854',  // Green - heritage
    'Politics & History':    '#CE1126',  // Red - passion
    'Slang & Language':      '#FDD835',  // Gold - trendy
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
