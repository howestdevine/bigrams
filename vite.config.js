import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths: the build works at any address, including
  // https://<user>.github.io/<repo>/ on GitHub Pages, without naming the repo here.
  base: './',
});
