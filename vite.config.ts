import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      input: {
        background: resolve(__dirname, 'src/background.ts'),
        newtab: resolve(__dirname, 'newtab.html'),
      },
      output: {
        entryFileNames: (chunkInfo: any) => {
          return chunkInfo.name === 'background' ? 'background.js' : '[name]-[hash].js';
        },
      },
    },
  },
  publicDir: 'public',
}) 