import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // funciona em qualquer pasta (GitHub Pages, Hostinger...)
  build: { target: 'es2020', chunkSizeWarningLimit: 1500 },
});
