import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

(async () => {
  console.log('🚀 Running Custom WordPress Multi-Application Compiler...');

  // Pass 1: Compile completely independent frontend tracking engine
  await build({
    configFile: false,
    plugins: [react()],
    build: {
      outDir: resolve(__dirname, 'dist'),
      emptyOutDir: true, // Clean old assets out on the first pass
      rollupOptions: {
        input: resolve(__dirname, 'assets/js/main-frontend.jsx'),
        output: {
          format: 'iife', // Disables code splitting entirely
          entryFileNames: 'frontend-tracker.js',
          assetFileNames: '[name].[ext]'
        }
      }
    }
  });

  // Pass 2: Compile independent admin control dashboard
  await build({
    configFile: false,
    plugins: [react()],
    build: {
      outDir: resolve(__dirname, 'dist'),
      emptyOutDir: false, // Keep frontend-tracker.js intact
      rollupOptions: {
        external: ['@wordpress/element'],
        input: resolve(__dirname, 'assets/js/admin-dashboard.jsx'),
        output: {
          format: 'iife',
          entryFileNames: 'admin-dashboard.js',
          assetFileNames: '[name].[ext]',
          globals: {
            '@wordpress/element': 'wp.element'
          }
        }
      }
    }
  });

  console.log('Based assets generated inside /dist/ successfully!');
})();
