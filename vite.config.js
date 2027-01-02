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
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'KopiKita · s3-team-kopikita',
        short_name: 'KopiKita',
        description: 'Campus food ordering for IIUM Mahallah cafes',
        theme_color: '#00685e',
        background_color: '#f7f8fa',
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
        // Google sign-in lives under /__/auth/ and needs the network: never answer it with index.html
        navigateFallbackDenylist: [/^\/__\//],
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        // Each member adds ONE route below, with the comment line above it.
        // Firestore data itself is cached by the SDK (persistentLocalCache in src/firebase.js).
        runtimeCaching: [
          // ── App: menu photos (links to other sites) · Setup lead 2415455 ──
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // ── Feature: Favourites · owner 2415455 ──
          // Shop/menu fallback data used by the Favourites page and shop pages.
          {
            urlPattern: ({ url }) => url.origin === self.location.origin && url.pathname.startsWith('/api/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'favourites-api', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 } },
          },
          // ── Feature: Ratings · owner 2416969 ──
          // Quick tags for the review form. Show the saved copy at once and update it in the
          // background, so a new tag shows on the next visit. Reviews themselves are in Firestore's cache.
          {
            urlPattern: ({ url }) => url.pathname === '/data/ratings.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'ratings-data' },
          },
                  // ── Feature: Surplus · owner 2411067 ──
          // Pickup time presets for the vendor form. Show the saved copy at once and update it in the
          // background. The surplus posts themselves are in Firestore's cache.
          {
            urlPattern: ({ url }) => url.pathname === '/data/surplus-presets.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'surplus-presets' },
          },
        ],
      },
    }),
  ],
})
