import tailwindcss from '@tailwindcss/vite';
import solidLint from 'eslint-plugin-solid/configs/typescript';
import { defineConfig, lazyPlugins } from 'vite-plus';
import solidPlugin from 'vite-plugin-solid';

export default defineConfig({
  plugins: lazyPlugins(() => [solidPlugin(), tailwindcss()]),
  base: '/summer-soundscape/', // GitHub Pages用のベースパス
  server: {
    port: 3000,
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
  },
  fmt: {
    ignorePatterns: ['.claude/**'],
    singleQuote: true,
    trailingComma: 'es5',
  },
  lint: {
    jsPlugins: ['eslint-plugin-solid'],
    rules: {
      ...solidLint.rules,
      'solid/style-prop': ['warn', { allowString: true }],
    },
    options: { typeAware: true, typeCheck: true },
  },
});
