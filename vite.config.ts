import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the same build works on GitHub Pages, Cloudflare Pages and inside the Android wrapper later.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    testTimeout: 180000,
  },
});
