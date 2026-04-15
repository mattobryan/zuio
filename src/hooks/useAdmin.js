// src/hooks/useAdmin.js
// ─────────────────────────────────────────────────────────────────────────────
// Admin CRUD operations via Supabase.
// All writes go directly to the database and are immediately visible
// to ALL players on any device — no refresh needed.
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function useAdmin() {
  const [saving,  setSaving]  = useState(false)
  const [deleting, setDeleting] = useState(null)  // id of word being deleted
  const [adminErr, setAdminErr] = useState(null)

  // ── Add a new word ─────────────────────────────────────────────────────────
  async function addWord({ word, category, taboo }) {
    setSaving(true)
    setAdminErr(null)
    try {
      // Generate a readable ID from category code + timestamp
      const catCode = category.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
      const id      = `${catCode}${Date.now().toString().slice(-4)}`

      const { error } = await supabase
        .from('words')
        .insert([{ id, word: word.trim(), category, taboo, active: true }])

      if (error) throw error
      return { success: true }
    } catch (err) {
      setAdminErr(err.message)
      return { success: false, error: err.message }
    } finally {
      setSaving(false)
    }
  }

  // ── Update an existing word ────────────────────────────────────────────────
  async function updateWord(id, { word, category, taboo }) {
    setSaving(true)
    setAdminErr(null)
    try {
      const { error } = await supabase
        .from('words')
        .update({ word: word.trim(), category, taboo })
        .eq('id', id)

      if (error) throw error
      return { success: true }
    } catch (err) {
      setAdminErr(err.message)
      return { success: false, error: err.message }
    } finally {
      setSaving(false)
    }
  }

  // ── Soft-delete (set active = false) ──────────────────────────────────────
  // We never hard-delete words — they might be useful later
  async function retireWord(id) {
    setDeleting(id)
    setAdminErr(null)
    try {
      const { error } = await supabase
        .from('words')
        .update({ active: false })
        .eq('id', id)

      if (error) throw error
      return { success: true }
    } catch (err) {
      setAdminErr(err.message)
      return { success: false }
    } finally {
      setDeleting(null)
    }
  }

  return { addWord, updateWord, retireWord, saving, deleting, adminErr }
}
