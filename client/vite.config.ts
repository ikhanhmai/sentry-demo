import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Same-origin /api calls avoid CORS and preserve sentry-trace headers.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
