/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Khi deploy lên GitHub Pages (project site) CI đặt VITE_BASE=/daily-UI-lab/
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  server: { port: 5173 },
  test: { environment: 'jsdom' },
});
