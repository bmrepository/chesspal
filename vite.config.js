import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'The Chess Pal',
        short_name: 'Chess Pal',
        description: 'Learn the most well-known chess openings, right in your browser.',
        theme_color: '#312e2b',
        background_color: '#312e2b',
        display: 'standalone',
        start_url: '.',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        // Pal's voice clips are cached the first time they play, so lessons you have heard work offline.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/voice/') && url.pathname.endsWith('.mp3'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pal-voice',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 2000 },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
})
