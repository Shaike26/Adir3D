import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    assetsInlineLimit: 0,   // never inline frames
    chunkSizeWarningLimit: 1200,
    modulePreload: { polyfill: false }, // no inline script, so the strict CSP holds
  },
});
