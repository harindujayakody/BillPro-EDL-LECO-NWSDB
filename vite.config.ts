import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    // The app is on the phone already, so size matters little. Readable names and lines make crash reports useful.
    minify: false,
    // The splash picture lives inside index.html, so it is there on the very first frame.
    assetsInlineLimit: (file) => (file.endsWith('splash.webp') ? true : undefined),
  },
})
