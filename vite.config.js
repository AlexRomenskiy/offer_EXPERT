import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// The React app builds from app.html, not index.html: craftlions.ca/ is the
// static Growth System page in public/index.html, and Vercel serves files
// before rewrites. vercel.json rewrites every other route to /app.html.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        app: fileURLToPath(new URL('./app.html', import.meta.url)),
        // Same app, English share preview for the U-Brand cases page (/ubrand)
        ubrand: fileURLToPath(new URL('./ubrand.html', import.meta.url)),
      },
    },
  },
})
