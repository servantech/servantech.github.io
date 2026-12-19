import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' → GitHub Pages'te hem kullanıcı sitesinde hem proje sitesinde çalışır.
// Three.js, App.jsx'teki lazy import sayesinde zaten ayrı parçada yüklenir.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200 },
});
