// src/components/AdminLogin.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Password gate for the admin panel.
// Password is stored in .env as VITE_ADMIN_PASSWORD — never hardcoded.
// Returns true/false to parent so it can gate the admin screen.
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import { COLORS } from '../lib/design'
import { BackBtn, Btn } from './Shared'

export default function AdminLogin({ onBack, onLogin }) {
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [shaking,  setShaking]  = useState(false)   // shake animation on wrong password

  function attempt() {
    const success = onLogin(password)
    if (!success) {
      setError('Nywila isiyo sahihi — Wrong password')
      setPassword('')
      // Briefly trigger shake, then reset
      setShaking(true)
      setTimeout(() => setShaking(false), 500)
    }
  }

  return (
    <div style={{ textAlign: 'center', padding: '64px 0' }}>
      <BackBtn onClick={onBack} />

      <div style={{ fontSize: 44, marginBottom: 16 }}>🔐</div>
      <h2 style={{ fontSize: 24, fontWeight: 900, marginBottom: 6 }}>ADMIN ACCESS</h2>
      <p style={{ color: COLORS.muted, fontSize: 13, marginBottom: 32 }}>
        Weka nywila — Enter password
      </p>

      {/* Password input — Enter key submits */}
      <input
        type="password"
        value={password}
        onChange={e => { setPassword(e.target.value); setError('') }}
        onKeyDown={e => e.key === 'Enter' && attempt()}
        placeholder="••••••••"
        style={{
          width:         '100%',
          background:    shaking ? '#1a0505' : '#1a1a1a',
          border:        `1px solid ${error ? COLORS.red : '#252525'}`,
          borderRadius:  10,
          padding:       '14px 16px',
          color:         '#fff',
          fontSize:      20,
          textAlign:     'center',
          letterSpacing: 8,
          marginBottom:  10,
          boxSizing:     'border-box',
          outline:       'none',
          fontFamily:    'inherit',
          transition:    'background 0.2s, border-color 0.2s',
        }}
      />

      {/* Error message */}
      {error && (
        <p style={{ color: COLORS.red, fontSize: 13, marginBottom: 12 }}>
          {error}
        </p>
      )}

      <Btn color={COLORS.dimmed} onClick={attempt}>
        INGIA — ENTER →
      </Btn>
    </div>
  )
}
