import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Páginas estáticas: portada visual (/), servicios (/servicios/) y landing de campaña (/navidad/).
// Cada una sale como index.html propio en dist/, así /navidad/ abre directo y funciona al recargar.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        navidad: resolve(import.meta.dirname, 'navidad/index.html'),
        servicios: resolve(import.meta.dirname, 'servicios/index.html'),
      },
    },
  },
});
