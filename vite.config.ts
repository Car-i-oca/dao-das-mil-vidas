import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Murim Quest 2.0 (Renascimento): entrada em index.html, código em src2/, saída em dist/.
// public/ guarda só o sw.js de limpeza do service worker da 1.x.
export default defineConfig({
  base: './',
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
});
