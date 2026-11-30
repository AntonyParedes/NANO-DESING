import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Dos páginas estáticas: la web principal (/) y la landing de campaña (/navidad/).
// Cada una sale como index.html propio en dist/, así /navidad/ abre directo y funciona al recargar.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        navidad: resolve(import.meta.dirname, 'navidad/index.html'),
      },
    },
  },
});
