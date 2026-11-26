import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => rutas relativas: funciona en https://<usuario>.github.io/<cualquier-repo>/
export default defineConfig({
  base: './',
  plugins: [react()],
});
