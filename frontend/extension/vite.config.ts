import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { fileURLToPath, URL } from 'node:url'

const supabaseUrl = 'https://jijdyimsifggifjeorep.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppamR5aW1zaWZnZ2lmamVvcmVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk4Nzc2MDMsImV4cCI6MjA2NTQ1MzYwM30.FKWhPiAjS8DR95sn8iGF9xLQmRrThStF3_lBGXthfa8';

export default defineConfig(({ mode }) => {
  return {
    plugins: [react()],
    base: '/',
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supabaseAnonKey),
      'import.meta.env': JSON.stringify(process.env),
      'process.env': JSON.stringify(process.env),
      // Add polyfills for AWS Amplify
      global: 'globalThis',
    },
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
        },
        output: {
          entryFileNames: '[name]-[hash].js',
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
