// src/components/Admin.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Admin panel — add, edit, and retire words in the live Supabase database.
//
// All changes are immediately live for every player on every device.
// Words are never hard-deleted — they are "retired" (active = false).
// This preserves history and lets us restore words later if needed.
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import { COLORS, CATEGORIES } from '../lib/design'
import { useAdmin } from '../hooks/useAdmin'
import { BackBtn, Btn, CatTag } from './Shared'

export default function Admin({ words, onBack }) {
  const { addWord, updateWord, retireWord, saving, deleting, adminErr } = useAdmin()

  // ── Form state ────────────────────────────────────────────────────────────
  const [formWord,  setFormWord]  = useState('')
  const [formCat,   setFormCat]   = useState(CATEGORIES[0])
  const [formTaboo, setFormTaboo] = useState(['', '', '', '', ''])
  const [editId,    setEditId]    = useState(null)   // null = add mode, string = edit mode
  const [formError, setFormError] = useState('')

  // ── List state ────────────────────────────────────────────────────────────
  const [search,    setSearch]    = useState('')
  const [filter,    setFilter]    = useState('All')
  const [showForm,  setShowForm]  = useState(false)

  // ── Derived list ──────────────────────────────────────────────────────────
  const filtered = words.filter(w =>
    (filter === 'All' || w.category === filter) &&
    w.word.toLowerCase().includes(search.toLowerCase())
  )

  // Count per category for the stats strip
  const counts = CATEGORIES.reduce((acc, c) => {
    acc[c] = words.filter(w => w.category === c).length
    return acc
  }, {})

  // ── Form handlers ─────────────────────────────────────────────────────────

  function updateTaboo(index, value) {
    const updated = [...formTaboo]
    updated[index] = value
    setFormTaboo(updated)
  }

  function startEdit(w) {
    setEditId(w.id)
    setFormWord(w.word)
    setFormCat(w.category)
    // Pad taboo array to always have 5 slots
    setFormTaboo([...w.taboo, '', '', '', '', ''].slice(0, 5))
    setFormError('')
    setShowForm(true)
    // Scroll to top so the form is visible
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditId(null)
    setFormWord('')
    setFormCat(CATEGORIES[0])
    setFormTaboo(['', '', '', '', ''])
    setFormError('')
    setShowForm(false)
  }

  async function handleSubmit() {
    // Validation
    const tabooList = formTaboo.map(t => t.trim()).filter(Boolean)
    if (!formWord.trim()) { setFormError('Andika neno kuu — Enter the main word'); return }
    if (tabooList.length < 2) { setFormError('Ongeza angalau maneno 2 marufuku — Add at least 2 taboo words'); return }

    const payload = { word: formWord, category: formCat, taboo: tabooList }
    const result  = editId
      ? await updateWord(editId, payload)
      : await addWord(payload)

    if (result.success) {
      resetForm()
      // Force a page reload so the word list reflects the Supabase update.
      // (A more elegant approach would use Supabase realtime subscriptions —
      //  add that as a future upgrade when you have more time.)
      window.location.reload()
    } else {
      setFormError(result.error || 'Hitilafu — something went wrong')
    }
  }

  async function handleRetire(id) {
    if (!window.confirm('Futa neno hili? Unaweza kulirudisha baadaye.\n\nRetire this word? You can restore it later.')) return
    const result = await retireWord(id)
    if (result.success) window.location.reload()
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: '32px 0 60px' }}>
      <BackBtn onClick={onBack} />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 24, fontWeight: 900 }}>
          WORD BANK{' '}
          <span style={{ color: COLORS.green }}>({words.length})</span>
        </h2>
        <button onClick={() => { setShowForm(f => !f); setEditId(null) }} style={{
          background:    showForm ? COLORS.dimmed : COLORS.green,
          border:        'none',
          borderRadius:  8,
          padding:       '8px 14px',
          color:         '#fff',
          fontSize:      13,
          fontWeight:    700,
          cursor:        'pointer',
          fontFamily:    'inherit',
        }}>
          {showForm ? '✕ CANCEL' : '+ ADD WORD'}
        </button>
      </div>

      {/* Category stats strip */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {CATEGORIES.map(c => (
          <div key={c} style={{
            background:    COLORS.cardBg,
            borderRadius:  8,
            padding:       '5px 10px',
            fontSize:      11,
            color:         COLORS.muted,
          }}>
            <span style={{ color: COLORS.cat[c], fontWeight: 700 }}>{counts[c]}</span>
            {' '}{c.split(' ')[0]}
          </div>
        ))}
      </div>

      {/* ── Add / Edit form ── */}
      {showForm && (
        <div style={{
          background:    COLORS.cardBg,
          borderRadius:  16,
          padding:       20,
          marginBottom:  24,
          border:        `1px solid ${editId ? COLORS.green : COLORS.border}`,
        }}>
          <p style={{ color: COLORS.muted, fontSize: 11, letterSpacing: 2, marginBottom: 14 }}>
            {editId ? '✏️  HARIRI NENO — EDIT WORD' : '➕ ONGEZA NENO — ADD WORD'}
          </p>

          {/* Main word */}
          <input
            value={formWord}
            onChange={e => setFormWord(e.target.value)}
            placeholder="Neno kuu (e.g. Githeri)"
            style={inputSt}
          />

          {/* Category selector */}
          <select
            value={formCat}
            onChange={e => setFormCat(e.target.value)}
            style={{ ...inputSt, cursor: 'pointer' }}
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Taboo words — 5 inputs */}
          <p style={{ color: '#444', fontSize: 11, letterSpacing: 1, margin: '4px 0 8px' }}>
            MANENO MARUFUKU — TABOO WORDS (angalau 2 / at least 2)
          </p>
          {formTaboo.map((t, i) => (
            <input
              key={i}
              value={t}
              onChange={e => updateTaboo(i, e.target.value)}
              placeholder={`Neno marufuku ${i + 1}`}
              style={{ ...inputSt, marginBottom: 6 }}
            />
          ))}

          {/* Validation / API error */}
          {(formError || adminErr) && (
            <p style={{ color: COLORS.red, fontSize: 13, marginBottom: 10 }}>
              {formError || adminErr}
            </p>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <Btn color={COLORS.green} onClick={handleSubmit} disabled={saving}>
              {saving ? 'INAHIFADHI...' : editId ? '✓ HIFADHI — SAVE' : '+ ONGEZA — ADD'}
            </Btn>
            {editId && (
              <Btn color={COLORS.dimmed} onClick={resetForm} small>
                CANCEL
              </Btn>
            )}
          </div>
        </div>
      )}

      {/* ── Search + category filter ── */}
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="🔍 Tafuta neno — Search words..."
        style={{ ...inputSt, marginBottom: 10 }}
      />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {['All', ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{
            padding:      '6px 11px',
            borderRadius: 20,
            border:       '1px solid',
            borderColor:  filter === c ? COLORS.green : '#222',
            background:   filter === c ? COLORS.green : 'transparent',
            color:        filter === c ? '#fff' : COLORS.muted,
            fontSize:     10,
            fontWeight:   700,
            cursor:       'pointer',
            fontFamily:   'inherit',
          }}>
            {c === 'All' ? 'ZOTE' : c.split(' ')[0].toUpperCase()}
          </button>
        ))}
      </div>

      {/* Result count */}
      <p style={{ color: COLORS.dimmed, fontSize: 12, marginBottom: 12 }}>
        {filtered.length} matokeo — results
      </p>

      {/* ── Word list ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(w => (
          <div key={w.id} style={{
            background:   COLORS.cardBg,
            borderRadius: 12,
            padding:      '14px 16px',
            border:       `1px solid ${editId === w.id ? COLORS.green : COLORS.border}`,
          }}>
            {/* Word header row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <CatTag category={w.category} color={COLORS.cat[w.category]} />
                <p style={{ fontWeight: 900, fontSize: 16, marginTop: 6 }}>{w.word}</p>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => startEdit(w)}
                  title="Edit"
                  style={iconBtn}
                >✏️</button>
                <button
                  onClick={() => handleRetire(w.id)}
                  disabled={deleting === w.id}
                  title="Retire word"
                  style={{ ...iconBtn, background: '#1a0505', opacity: deleting === w.id ? 0.5 : 1 }}
                >🗑</button>
              </div>
            </div>

            {/* Taboo word chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
              {(w.taboo || []).map((t, i) => (
                <span key={i} style={{
                  background:    '#1a1a1a',
                  borderRadius:  6,
                  padding:       '3px 9px',
                  fontSize:      10,
                  color:         COLORS.red,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}>
                  {t}
                </span>
              ))}
            </div>

            {/* Word ID + date — small metadata */}
            <p style={{ color: '#2a2a2a', fontSize: 10, marginTop: 8 }}>
              ID: {w.id}
              {w.updated_at && ` · Updated: ${new Date(w.updated_at).toLocaleDateString()}`}
            </p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: COLORS.dimmed }}>
          <p style={{ fontSize: 32, marginBottom: 8 }}>🔍</p>
          <p>Hakuna matokeo — No words found</p>
        </div>
      )}
    </div>
  )
}

// ── Local style constants ──────────────────────────────────────────────────
const inputSt = {
  width:        '100%',
  background:   '#1a1a1a',
  border:       '1px solid #252525',
  borderRadius: 10,
  padding:      '13px 16px',
  color:        '#fff',
  fontSize:     15,
  marginBottom: 10,
  boxSizing:    'border-box',
  outline:      'none',
  fontFamily:   'inherit',
}

const iconBtn = {
  background:   '#1a1a1a',
  border:       'none',
  borderRadius: 6,
  padding:      '6px 8px',
  cursor:       'pointer',
  fontSize:     14,
}
