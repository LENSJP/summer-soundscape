import { defineConfig } from 'vite-plus';

export default defineConfig({
  base: '/summer-soundscape/', // GitHub Pages用のベースパス
  server: {
    port: 3000,
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
  fmt: {
    ignorePatterns: ['.claude/**'],
    singleQuote: true,
    trailingComma: 'es5',
  },
  lint: {
    options: { typeAware: true, typeCheck: true },
  },
});
