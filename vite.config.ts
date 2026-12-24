import { defineConfig } from 'vite';

// User site (myasir-khan.github.io) is served from the domain root.
export default defineConfig({
  base: '/',
  build: { target: 'es2020', cssCodeSplit: true, assetsInlineLimit: 2048 },
});
