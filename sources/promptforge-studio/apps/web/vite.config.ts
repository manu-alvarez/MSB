import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'auto',
      disable: false,
      manifest: {
        id: './',
        name: 'PromptForge Studio',
        short_name: 'PromptForge',
        description:
          'Compilador cognitivo de prompts de grado de producción: taxonomía avanzada, barrera OWASP, LangGPT + XML y suites Promptfoo.',
        start_url: './',
        scope: '.',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0b1020',
        theme_color: '#0b1020',
        lang: 'es',
        categories: ['productivity', 'developer tools', 'utilities'],
        shortcuts: [
          {
            name: 'Nuevo prompt',
            short_name: 'Nuevo',
            url: './#/studio',
          },
        ],
        icons: [
          { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: './icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        navigateFallback: './index.html',
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /^https?:\/\/[^/]+\/api\/v1\/(meta|mcp\/manifest)/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'api-meta', expiration: { maxEntries: 20, maxAgeSeconds: 300 } },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@pgen/core': fileURLToPath(new URL('../../packages/core/src/index.ts', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:9123',
    },
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 250,
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          md: ['marked', 'dompurify'],
          db: ['dexie', 'dexie-react-hooks'],
        },
      },
    },
  },
});
