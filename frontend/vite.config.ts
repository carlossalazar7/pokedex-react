import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// VITE_BASE_PATH lo define el workflow de GitHub Pages (/<nombre-del-repo>/).
export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
  },
});
