// PWA setup · Setup lead 2415455
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'KopiKita',
        short_name: 'KopiKita',
        description: 'Campus food ordering for IIUM Mahallah cafes',
        theme_color: '#7a4a21',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell is precached (js, css, html, icons). Offline page loads use this.
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'],
        // Each member adds ONE route below, with the comment line above it.
        // Firestore data itself is cached by the SDK (persistentLocalCache in src/firebase.js).
        runtimeCaching: [
          // ── Feature: Favourites · owner 2415455 ──
          // Shop/menu fallback data used by the Favourites page and shop pages.
          {
            urlPattern: ({ url }) => url.origin === self.location.origin && url.pathname.startsWith('/api/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'favourites-api', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 } },
          },
          // ── Feature: Ratings · owner 2416969 ──
          // No route on purpose. Ratings only talks to Firestore (a live POST/streaming connection
          // that Workbox can't cache), and its page files are already precached above.
          // Offline reviews come from persistentLocalCache. See src/features/ratings/README.md.
          // ── Feature: Surplus · owner 2411067 ── (Shin adds his route here)
        ],
      },
    }),
  ],
})
