import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS
    ? '/04jadikancerita-ujicoba/'
    : '/',
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        validate: 'validate.html'
      }
    }
  }
});
