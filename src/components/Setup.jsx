// src/components/Setup.jsx
import { useState } from 'react'
import { COLORS, CATEGORIES } from '../lib/design'
import { BackBtn, Btn } from './Shared'

export default function Setup({ words, onBack, onStart }) {
  const [t1,           setT1]           = useState('Team Simba')
  const [t2,           setT2]           = useState('Team Chui')
  const [target,       setTarget]       = useState(20)
  const [customTarget, setCustomTarget] = useState('')
  const [catFilter,    setCatFilter]    = useState('All')

  const TARGET_OPTIONS = [10, 15, 20, 30, 'Custom']

  // How many cards are available given the selected category filter
  const deckSize = catFilter === 'All'
    ? words.length
    : words.filter(w => w.category === catFilter).length

  // Resolve the effective target (handles "Custom" case)
  const effectiveTarget = target === 'Custom'
    ? (parseInt(customTarget) || 20)
    : target

  function handleStart() {
    if (deckSize < 5) return   // Not enough cards to play
    onStart({
      t1:        t1.trim() || 'Team Simba',
      t2:        t2.trim() || 'Team Chui',
      target:    effectiveTarget,
      catFilter,
    })
  }

  return (
    <div style={{ padding: '32px 0' }}>
      <BackBtn onClick={onBack} />
      <h2 style={{ fontSize: 26, fontWeight: 900, marginBottom: 24 }}>WEKA MCHEZO</h2>

      {/* ── Team names ── */}
      <Label>MAJINA YA TIMU — Team Names</Label>
      <input value={t1} onChange={e => setT1(e.target.value)} style={inputStyle}
        placeholder="Team 1 (e.g. Team Simba)" />
      <input value={t2} onChange={e => setT2(e.target.value)} style={inputStyle}
        placeholder="Team 2 (e.g. Team Chui)" />

      {/* ── Target score ── */}
      <Label style={{ marginTop: 20 }}>POINTI ZA KUSHINDA — Target Score</Label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        {TARGET_OPTIONS.map(n => (
          <button key={n} onClick={() => setTarget(n)} style={{
            flex:        1, minWidth: 48, padding: '12px 0',
            borderRadius: 8, border: '2px solid',
            borderColor:  target === n ? COLORS.green : '#333',
            background:   target === n ? COLORS.green : 'transparent',
            color:        '#fff', fontSize: 14, fontWeight: 700,
            cursor:       'pointer', fontFamily: 'inherit',
          }}>{n}</button>
        ))}
      </div>
      {target === 'Custom' && (
        <input type="number" value={customTarget}
          onChange={e => setCustomTarget(e.target.value)}
          style={inputStyle} placeholder="Enter a custom score (e.g. 25)" />
      )}

      {/* ── Category filter ── */}
      <Label style={{ marginTop: 20 }}>CHAGUA KATEGORIA — Play a Specific Category</Label>
      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 6 }}>
        {['All', ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setCatFilter(c)} style={{
            padding:      '7px 12px',
            borderRadius: 20, border: '1px solid',
            borderColor:  catFilter === c ? COLORS.green : '#222',
            background:   catFilter === c ? COLORS.green : 'transparent',
            color:        catFilter === c ? '#fff' : '#555',
            fontSize:     11, fontWeight: 700, cursor: 'pointer',
            fontFamily:   'inherit',
          }}>
            {c === 'All' ? 'ZOTE / ALL' : c.split(' ')[0].toUpperCase()}
          </button>
        ))}
      </div>
      <p style={{ color: COLORS.dimmed, fontSize: 12, marginBottom: 32 }}>
        {deckSize} kadi kwenye deck
        {deckSize < 5 && <span style={{ color: COLORS.red }}> — too few cards, add more words first</span>}
      </p>

      <Btn onClick={handleStart} disabled={deckSize < 5}>
        ANZA MCHEZO — START GAME →
      </Btn>
    </div>
  )
}

// Local style helpers
function Label({ children, style }) {
  return (
    <p style={{ color: '#777', fontSize: 11, letterSpacing: 2, marginBottom: 8, ...style }}>
      {children}
    </p>
  )
}

const inputStyle = {
  width: '100%', background: '#1a1a1a', border: '1px solid #252525',
  borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 15,
  marginBottom: 10, boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit',
}
