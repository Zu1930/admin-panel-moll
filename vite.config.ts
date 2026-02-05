import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import svgr from 'vite-plugin-svgr';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), svgr()],
  resolve: {
    alias: {
      '@': '/src',
      '@app': '/src/app/',
      '@public': '/public/',
      '@page': '/src/page/',
      '@entities': '/src/entities/',
      '@widgets': '/src/widgets/',
      '@shared': '/src/shared/',
      '@features': '/src/features/',
    },
  },
  preview: {
    host: true,
    port: 4173,
  },
});
