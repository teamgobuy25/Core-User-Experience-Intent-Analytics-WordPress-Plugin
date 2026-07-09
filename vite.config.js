import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        'frontend-tracker': resolve(__dirname, 'assets/js/main-frontend.jsx'),
        'admin-dashboard': resolve(__dirname, 'assets/js/admin-dashboard.jsx'),
      },
      output: {
        format: 'es',
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        dir: resolve(__dirname, 'dist'), // <-- changed from dist/assets to dist
        globals: {
          'wp.element': 'wp.element',
        },
      },
      external: ['wp.element'],
      // No extra chunks
      manualChunks: () => null,
    },
  },
});