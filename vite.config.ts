import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/camino/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.png', 'icons/*.png', 'brand/*'],
      manifest: {
        name: 'Camino',
        short_name: 'Camino',
        description: 'A daily path for speaking and reading beginner Spanish.',
        theme_color: '#1F7A4D',
        background_color: '#F6F1E8',
        display: 'standalone',
        orientation: 'any',
        start_url: '/camino/',
        scope: '/camino/',
        lang: 'en',
        categories: ['education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        // Opens Camino when a practice reminder is tapped.
        importScripts: ['notify-sw.js'],
      },
    }),
  ],
})
