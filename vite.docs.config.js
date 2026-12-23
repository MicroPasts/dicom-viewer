import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  root: resolve(__dirname, 'site'),
  base: './',
  build: {
    outDir: resolve(__dirname, 'docs'),
    emptyOutDir: true,
    sourcemap: false,
  },
  resolve: {
    alias: {
      '@micropasts/dicom-viewer': resolve(__dirname, 'src/index.js'),
    },
  },
});
