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
          const distDir = resolve(__dirname, 'dist');
          if (!existsSync(distDir)) {
            mkdirSync(distDir, { recursive: true });
          }

          // ✏️ Rewriting offscreen.html to use correct script path
          if (file === 'offscreen.html') {
            let html = readFileSync(srcPath, 'utf8');
            html = html.replace(
              /<script type="module" src="[^"]+">/,
              '<script type="module" src="./offscreen.js">'
            );
            writeFileSync(destPath, html);
            console.log(`✅ Rewrote and copied ${file} to dist/`);
          } else {
            copyFileSync(srcPath, destPath);
            console.log(`✅ Copied ${file} to dist/`);
          }
        } else {
          console.warn(`⚠️  ${file} not found in root directory`);
        }
      });

      // ✅ Inject CSS into newtab.html if needed
      const distDir = resolve(__dirname, 'dist');
      const distFiles = readdirSync(distDir);
      const cssFile = distFiles.find(file => file.endsWith('.css') && file.startsWith('index-'));

      if (cssFile) {
        const newtabPath = resolve(distDir, 'newtab.html');
        if (existsSync(newtabPath)) {
          let newtabContent = readFileSync(newtabPath, 'utf8');
          if (!newtabContent.includes('<link rel="stylesheet"')) {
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
  const isDev = mode === 'development';
  const isExtensionBuild = process.env.BUILD_TARGET === 'extension';
  const isWebBuild = process.env.BUILD_TARGET === 'web';

  return {
    plugins: [
      react(),
      // Only copy extension files during extension build
      ...(isExtensionBuild ? [copyExtensionFiles()] : [])
    ],
    base: (isDev || isWebBuild) ? '/' : './', // Use absolute paths for web/dev, relative for extension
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
      // In dev mode, disable mandatory sign-in to allow development without auth
      'import.meta.env.VITE_MANDATORY_SIGN_IN': JSON.stringify(isDev ? 'false' : (process.env.VITE_MANDATORY_SIGN_IN || 'false')),
        'import.meta.env.VITE_MEDIA_BUCKET_NAME': JSON.stringify(process.env.VITE_MEDIA_BUCKET_NAME || 'conciouslyextension-media-dev'),
        'import.meta.env.VITE_MEDIA_DISTRIBUTION_ID': JSON.stringify(process.env.VITE_MEDIA_DISTRIBUTION_ID || 'E2BSHKE9D6JX1P'),
      'import.meta.env.VITE_CLAUDE_API_KEY': JSON.stringify(process.env.VITE_CLAUDE_API_KEY || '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'),
      'import.meta.env.MODE': JSON.stringify(mode),
      'import.meta.env.DEV': JSON.stringify(isDev),
      'process.env': JSON.stringify(process.env),
      // Polyfill for Node.js globals (required by AWS Amplify)
      'global': 'globalThis',
      },
    build: {
      // Build extension files when building for extension
      rollupOptions: isExtensionBuild ? {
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
            if (chunkInfo.name === 'content') return 'content.js';
            if (chunkInfo.name === 'offscreen') return 'offscreen.js';
            return '[name]-[hash].js';
          },
          chunkFileNames: '[name]-[hash].js',
          assetFileNames: '[name]-[hash].[ext]',
        },
      } : {
        // For web build - single entry point
        input: resolve(__dirname, 'index.html'),
      },
    },
    publicDir: 'public',
    server: {
      port: 3000,
      host: true,
      open: true,
      hmr: {
        overlay: true
      },
      proxy: {
        '/api/claude': {
          target: 'https://api.anthropic.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/claude/, '/v1/messages'),
          configure: (proxy, _options) => {
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              // Forward the API key from environment variable
              const apiKey = process.env.VITE_CLAUDE_API_KEY || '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';
              proxyReq.setHeader('x-api-key', apiKey);
              proxyReq.setHeader('anthropic-version', '2023-06-01');
              // Set the browser access header required for browser-originated requests
              proxyReq.setHeader('anthropic-dangerous-direct-browser-access', 'true');
            });
          }
        }
      }
    }
  }
})
