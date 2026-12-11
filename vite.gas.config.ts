import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    {
      name: 'copy-gas-singlefile-index',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const builtHtml = path.resolve(__dirname, 'dist-gas/index.html');
        const targetHtml = path.resolve(__dirname, 'public/gas/Index.html');
        if (fs.existsSync(builtHtml)) {
          fs.mkdirSync(path.dirname(targetHtml), { recursive: true });
          fs.copyFileSync(builtHtml, targetHtml);
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    outDir: 'dist-gas',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    sourcemap: false,
  },
});
