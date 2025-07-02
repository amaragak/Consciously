import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'fs'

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

      // Copy src directory for offscreen.ts
      const srcDir = resolve(__dirname, 'src');
      const distSrcDir = resolve(__dirname, 'dist', 'src');
      
      if (existsSync(srcDir)) {
        if (!existsSync(distSrcDir)) {
          mkdirSync(distSrcDir, { recursive: true });
        }
        
        // Copy offscreen.ts specifically
        const offscreenSrc = resolve(srcDir, 'offscreen.ts');
        const offscreenDest = resolve(distSrcDir, 'offscreen.ts');
        
        if (existsSync(offscreenSrc)) {
          copyFileSync(offscreenSrc, offscreenDest);
          console.log(`✅ Copied src/offscreen.ts to dist/src/offscreen.ts`);
        }
      }

      // Find the built CSS file and inject it into newtab.html
      const distDir = resolve(__dirname, 'dist');
      
      // Read the dist directory to find the CSS file dynamically
      const distFiles = readdirSync(distDir);
      const cssFile = distFiles.find(file => file.endsWith('.css') && file.startsWith('index-'));
      
      if (cssFile) {
        const newtabPath = resolve(distDir, 'newtab.html');
        if (existsSync(newtabPath)) {
          let newtabContent = readFileSync(newtabPath, 'utf8');
          
          // Check if CSS is already injected
          if (!newtabContent.includes('<link rel="stylesheet"')) {
            // Add CSS link before the closing </head> tag
            const cssLink = `  <link rel="stylesheet" href="./${cssFile}" />\n`;
            newtabContent = newtabContent.replace('</head>', cssLink + '</head>');
            
            writeFileSync(newtabPath, newtabContent);
            console.log(`✅ Injected ${cssFile} into newtab.html`);
          } else {
            console.log(`✅ CSS already injected into newtab.html`);
          }
        }
      } else {
        console.warn('⚠️  No CSS file found to inject');
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  return {
    plugins: [react(), copyExtensionFiles()],
    base: '/', // Use absolute paths for web deployment
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supabaseAnonKey),
      'process.env': JSON.stringify(process.env)
    },
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          newtab: resolve(__dirname, 'newtab.tsx'),
          background: resolve(__dirname, 'src/background.ts'),
          content: resolve(__dirname, 'src/content.ts'),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            if (chunkInfo.name === 'background') return 'background.js';
            if (chunkInfo.name === 'newtab') return 'newtab.js';
            if (chunkInfo.name === 'content') return 'src/content.js';
            return '[name]-[hash].js';
          },
          chunkFileNames: '[name]-[hash].js',
          assetFileNames: '[name]-[hash].[ext]',
        },
      },
    },
    publicDir: 'public',
    server: {
      port: 3000,
      host: true,
      open: true
    }
  }
})
