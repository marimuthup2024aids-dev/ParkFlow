import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Sachin Cricket Company — Vite config
// SCSS is handled natively by Vite + sass package
export default defineConfig({
  plugins: [react()],
})
