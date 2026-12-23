import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative addresses, so the app also works in a sub-folder such as GitHub Pages.
  base: './',
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:4173' } },
  build: { chunkSizeWarningLimit: 900 },
});
