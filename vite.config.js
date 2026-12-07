import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isAndroidTarget = process.env.VITE_TARGET === 'android';

export default defineConfig({
  base: isAndroidTarget ? './' : '/nha-chung-mochi/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  }
});
