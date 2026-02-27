import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default defineConfig({
  plugins: [
    react(),
    wasm(),
    topLevelAwait()
  ],
  resolve: {
    alias: {
      'velocis': new URL('../../packages/velocis/src/index.tsx', import.meta.url).pathname,
      'velocis-core-wasm': new URL('../../packages/core-wasm/pkg/velocis_core_wasm.js', import.meta.url).pathname
    }
  },
  server: {
    port: 3000
  }
});
