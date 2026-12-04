import { defineConfig } from 'vite';

// Relative base so the build works from any folder (OpenGame serves a static bundle).
export default defineConfig({
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
  server: { host: true },
});
