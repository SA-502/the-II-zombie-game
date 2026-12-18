import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 1800,
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@dimforge/rapier3d-compat')) return 'vendor-rapier';
          if (id.includes('node_modules/recast-navigation') || id.includes('node_modules/@recast-navigation')) return 'vendor-recast';
          if (id.includes('node_modules/three.quarks')) return 'vendor-quarks';
          if (id.includes('node_modules/three/') || id.includes('node_modules/three-mesh-bvh')) return 'vendor-three';
          if (id.includes('node_modules/postprocessing')) return 'vendor-pp';
          if (id.includes('node_modules/howler') || id.includes('node_modules/nipplejs') || id.includes('node_modules/miniplex') || id.includes('node_modules/zustand')) return 'vendor-core';
        },
      },
    },
  },
  server: {
    port: 5173,
    fs: { allow: ['.'] },
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      scope: './',
      filename: 'sw.js',
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,wasm}'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: /\.(?:glb|glz|ktx2|webp|png|jpg|hdr|mp3|m4a|json)$/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'fr-survival-3d-media-v3',
              expiration: { maxEntries: 180, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
      manifest: {
        name: 'FR Survival 3.0',
        short_name: 'FR Survival',
        description: '3D desert zombie survival game — built for mobile Safari & desktop',
        lang: 'ar',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'any',
        background_color: '#070b12',
        theme_color: '#070b12',
        icons: [
          { src: 'icons/pwa_192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/pwa_512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
});
