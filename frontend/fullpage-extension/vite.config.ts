import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'fs'

// Plugin to copy extension files
function copyExtensionFiles() {
  return {
    name: 'copy-extension-files',
    writeBundle() {
      const filesToCopy = [
        'manifest.json',
        'offscreen.html',
        'newtab.html',
        'audio-player.html'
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
        'import.meta.env.VITE_API_URL': JSON.stringify(process.env.VITE_API_URL || 'https://gbplht22yi.execute-api.eu-west-1.amazonaws.com/prod'),
        'import.meta.env.VITE_MEDIA_URL': JSON.stringify(process.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net'),
        'import.meta.env.VITE_REGION': JSON.stringify(process.env.VITE_REGION || 'eu-west-1'),
        'import.meta.env.VITE_USER_POOL_ID': JSON.stringify(process.env.VITE_USER_POOL_ID || 'eu-west-1_41rPj2jTK'),
        'import.meta.env.VITE_USER_POOL_CLIENT_ID': JSON.stringify(process.env.VITE_USER_POOL_CLIENT_ID || '4iue63sg1lilfkucfl02sn05kr'),
        'import.meta.env.VITE_MANDATORY_SIGN_IN': JSON.stringify(process.env.VITE_MANDATORY_SIGN_IN || 'false'),
        'import.meta.env.VITE_MEDIA_BUCKET_NAME': JSON.stringify(process.env.VITE_MEDIA_BUCKET_NAME || 'conciouslyextension-media-dev'),
        'import.meta.env.VITE_MEDIA_DISTRIBUTION_ID': JSON.stringify(process.env.VITE_MEDIA_DISTRIBUTION_ID || 'E2BSHKE9D6JX1P'),
        'process.env': JSON.stringify(process.env)
      },
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          newtab: resolve(__dirname, 'newtab.tsx'),
          background: resolve(__dirname, 'src/background.ts'),
          content: resolve(__dirname, 'src/content.ts'),
          offscreen: resolve(__dirname, 'src/offscreen.ts'),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            if (chunkInfo.name === 'background') return 'background.js';
            if (chunkInfo.name === 'newtab') return 'newtab.js';
            if (chunkInfo.name === 'content') return 'src/content.js';
            if (chunkInfo.name === 'offscreen') return 'src/offscreen.js';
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
