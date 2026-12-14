import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Stamped into the bundle at build time and shown next to the app name, so a
// glance at the header answers "is this actually the build I just pushed?".
// Pinned to America/New_York on purpose: the CI runner builds in UTC, and a
// version that disagreed with the wall clock would be worse than none.
const BUILD_ID = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
  .format(new Date())
  .replace(/\D/g, '')

// The same moment as an ISO instant, for the "this got updated" modal
// (src/components/UpdatedModal.tsx) — it renders in the DEVICE's own clock.
const BUILD_TIME = new Date().toISOString()

export default defineConfig({
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID), __BUILD_TIME__: JSON.stringify(BUILD_TIME) },
  plugins: [
    react(),
    VitePWA({
      // `prompt`, not `autoUpdate`: the page decides WHEN to reload for a new
      // build (src/lib/fresh.ts), because autoUpdate reloads the moment the new
      // worker activates — and that moment can be the last question of a final
      // test. The WORKER still activates itself (`skipWaiting` below): a worker
      // that waits to be asked is a worker a stale client never takes, which is
      // exactly how Ben's tablet downloaded a fix and then sat on it.
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
      workbox: {
        // Take over as soon as you are installed, and take over the page that is
        // already open. Together these are what let a device heal itself: the
        // old page is claimed, notices it, and reloads when it is safe to.
        skipWaiting: true,
        clientsClaim: true,
        // the FCM worker registers itself on its own scope (see src/push.ts) —
        // Workbox must not precache or serve it
        // §27 — a test pack's photos (~1.3 MB a test) are fetched when a stop
        // opens and cached then (rule below), not pushed onto every device
        globIgnores: ['**/firebase-messaging-sw.js', '**/lessons/**'],
        // the plugin default, plus m4a: the duel's One Piece shouts (~110 KB for
        // the set) are part of the game feeling like a game, so they ship offline
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,m4a}'],
        runtimeCaching: [
          {
            // 🎒 Test Prep photos (§27): each one costs its bytes once, the
            // first time its stop opens, and is free on every re-read after.
            urlPattern: ({ url }) => url.pathname.startsWith('/lessons/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'test-prep-photos',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
          {
            // Gym exercise demos (BUSINESS_REQUIREMENTS §18l). They are content-
            // addressed by exercise id and only ever replaced by re-running the
            // script, so CacheFirst is exactly right: the FIRST time you see an
            // exercise costs ~21 KB, and every time after that costs nothing —
            // including with no signal at all. Covers both places the script can
            // put them: Firebase Storage, or /gym/ in the app's own bundle.
            urlPattern: ({ url }) =>
              url.pathname.startsWith('/gym/') || /(^|\.)firebasestorage\.(googleapis\.com|app)$/.test(url.hostname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'gym-demos',
              expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 365 },
              // Storage download URLs are cross-origin; an opaque (status 0)
              // response still caches and still renders in an <img>.
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // 🎬 The St. Eugene video shelf (§24z). Its rows are YouTube's own
            // stills — ~300 of them, ~10 KB each, and the same picture every
            // time, because a thumbnail is content-addressed by video id. So
            // the shelf costs its pictures once and scrolls free afterwards,
            // which on his tablet is the difference between a shelf and a
            // page of grey rectangles.
            urlPattern: ({ url }) => /(^|\.)ytimg\.com$/.test(url.hostname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'se-video-thumbs',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'Wheels of Procrastination',
        short_name: 'WheelsOP',
        description: 'Spin the wheel. Do the thing. Set sail with Luffy.',
        theme_color: '#0c2338',
        background_color: '#0c2338',
        display: 'standalone',
        // §14f — map quizzes turn sideways; the rest of the app is laid out portrait
        orientation: 'any',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
