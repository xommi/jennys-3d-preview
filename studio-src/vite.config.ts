import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

/**
 * Öffentlicher Kunden-Build (J3D Wunsch-Studio):
 * Enthält KEINE fertigen Atelier-Vorlagen, KEINE Drucktests, KEIN manifold-3d WASM
 * und KEINE .3MF/.STL/.OBJ-Exporter. Das volle Inhaber-Studio liegt im privaten Repo
 * xommi/jennys-3d-studio-admin.
 */
export default defineConfig({
  plugins: [react()],
  base: './',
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
        },
      },
    },
  },
});
