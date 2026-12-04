import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Build do Murim Quest 2.0 (Renascimento). Separado da 1.x: raiz src2/, saída dist2/.
export default defineConfig({
  root: fileURLToPath(new URL('./src2', import.meta.url)),
  base: './',
  publicDir: false,
  build: {
    target: 'es2020',
    outDir: fileURLToPath(new URL('./dist2', import.meta.url)),
    emptyOutDir: true,
    chunkSizeWarningLimit: 700,
  },
});
