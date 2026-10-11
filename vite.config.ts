import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  test: { include: ['tests/unit/**/*.test.{ts,tsx}'] },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      manifest: {
        id: '/',
        name: 'Studyly · Study Dashboard',
        short_name: 'Studyly',
        lang: 'de',
        description: 'Module, Semester und Notenprognosen lokal auf deinem Gerät.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#5A738E',
        background_color: '#F4F5F6',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replaceAll('\\', '/');
          if (!normalizedId.includes('/node_modules/')) return;
          return /\/node_modules\/(react|react-dom|scheduler)\//.test(normalizedId)
            ? 'react-vendor'
            : 'vendor';
        },
      },
    },
  },
});
