import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    // The splash picture lives inside index.html, so it is there on the very first frame.
    assetsInlineLimit: (file) => (file.endsWith('splash.webp') ? true : undefined),
  },
})
