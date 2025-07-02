import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, existsSync, mkdirSync } from 'fs'

const supabaseUrl = 'https://jijdyimsifggifjeorep.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppamR5aW1zaWZnZ2lmamVvcmVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk4Nzc2MDMsImV4cCI6MjA2NTQ1MzYwM30.FKWhPiAjS8DR95sn8iGF9xLQmRrThStF3_lBGXthfa8';

// Plugin to copy extension files
function copyExtensionFiles() {
  return {
    name: 'copy-extension-files',
    writeBundle() {
      const filesToCopy = [
        'manifest.json',
        'offscreen.html',
        'newtab.html'
      ];
      
      filesToCopy.forEach(file => {
        const srcPath = resolve(__dirname, file);
        const destPath = resolve(__dirname, 'dist', file);
        
        if (existsSync(srcPath)) {
          // Ensure dist directory exists
          const distDir = resolve(__dirname, 'dist');
          if (!existsSync(distDir)) {
            mkdirSync(distDir, { recursive: true });
          }
          
          copyFileSync(srcPath, destPath);
          console.log(`✅ Copied ${file} to dist/`);
        } else {
          console.warn(`⚠️  ${file} not found in root directory`);
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  return {
    plugins: [react(), copyExtensionFiles()],
    base: '/',
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    define: {
      global: 'globalThis',
    },
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          newtab: resolve(__dirname, 'newtab.tsx'),
          background: resolve(__dirname, 'src/background.ts'),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            if (chunkInfo.name === 'background') return 'background.js';
            if (chunkInfo.name === 'newtab') return 'newtab.js';
            return '[name]-[hash].js';
          },
          chunkFileNames: '[name]-[hash].js',
          assetFileNames: '[name]-[hash].[ext]'
        },
      },
    },
    publicDir: 'public',
    server: {
      port: 3001,
      host: true,
      open: true
    },
    // Add optimizeDeps configuration for AWS Amplify
    optimizeDeps: {
      include: ['aws-amplify'],
      esbuildOptions: {
        define: {
          global: 'globalThis'
        }
      }
    }
  }
})
