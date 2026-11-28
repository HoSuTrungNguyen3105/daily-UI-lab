/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const target = process.env.VITE_PROXY_TARGET ?? 'http://localhost:3000';
export default defineConfig({
  // Khi deploy lên GitHub Pages (project site) CI đặt VITE_BASE=/daily-UI-lab/
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target, changeOrigin: true },
      '/socket.io': { target, ws: true },
    },
  },
  test: { environment: 'jsdom' },
});
