import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

const root = import.meta.dirname;

const apiProxy = {
  '/api': { target: process.env.VITE_API_PROXY ?? 'http://localhost:4000', changeOrigin: true },
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // The auto-injected registerSW.js only calls register() — it never
      // reloads an open page when a new build lands, so a customer could sit
      // on a stale bundle indefinitely. main.tsx registers via
      // `virtual:pwa-register` instead, which reloads on takeover.
      injectRegister: null,
      includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon-32.png'],
      manifest: {
        name: 'ZERO MAX — mening bonuslarim',
        // Home screens truncate at roughly 12 characters.
        short_name: 'ZERO MAX',
        description: 'Bonus balansi, xaridlar tarixi va raqamli kafolat varaqalari.',
        lang: 'uz',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0a0a09',
        theme_color: '#0a0a09',
        categories: ['shopping', 'finance'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          // Android crops these to its own shape, so the glyph sits in the safe zone.
          { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // The shell is cached so the app opens offline; data never is, because a
        // stale bonus balance is worse than an honest "no connection" message.
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: /\/icons\/.*\.png$/,
            handler: 'CacheFirst',
            options: { cacheName: 'icons', expiration: { maxEntries: 12 } },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(root, './src'),
      '@shared': path.resolve(root, './src/shared'),
    },
  },
  server: {
    port: 5174,
    proxy: apiProxy,
  },
  // `vite preview` does not inherit server.proxy, and previewing the built app
  // is the only way to exercise the service worker, which is disabled in dev.
  preview: {
    port: 4178,
    proxy: apiProxy,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['framer-motion'],
          vendor: ['react', 'react-dom', '@tanstack/react-query', 'axios'],
        },
      },
    },
  },
});
