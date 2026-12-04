import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';

/** Remove duplicate hashed manifold-*.wasm in assets/ because public/wasm/manifold.wasm is loaded via locateFile */
function dedupeManifoldWasm() {
  return {
    name: 'j3d-dedupe-manifold-wasm',
    closeBundle() {
      const assetsDir = path.resolve(__dirname, '../studio-pro/assets');
      if (!fs.existsSync(assetsDir)) return;
      for (const f of fs.readdirSync(assetsDir)) {
        if (/^manifold-.*\.wasm$/i.test(f)) {
          fs.unlinkSync(path.join(assetsDir, f));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), dedupeManifoldWasm()],
  base: './',
  optimizeDeps: {
    exclude: ['manifold-3d'],
  },
  assetsInclude: ['**/*.wasm'],
  build: {
    outDir: path.resolve(__dirname, '../studio-pro'),
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom', 'zustand'],
          icons: ['lucide-react'],
          cad: ['manifold-3d', 'fflate'],
        },
      },
    },
  },
});
