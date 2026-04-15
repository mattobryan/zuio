// vite.config.js
// ─────────────────────────────────────────────────────────────────────────────
// Build config for ZUIO game.
// IMPORTANT: Change `base` to match your GitHub repository name exactly.
// Example: if your repo is github.com/johndoe/zuio, base = '/zuio/'
// ─────────────────────────────────────────────────────────────────────────────

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  // Base URL — MUST match your GitHub repo name
  base: '/zuio/',

  build: {
    outDir: 'dist',
    sourcemap: false,
    // Split vendor bundle for faster loads
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },

  // Dev server settings
  server: {
    port: 3000,
    open: true,
  },
})
