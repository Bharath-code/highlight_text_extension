import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, existsSync, mkdirSync } from 'fs';

// Custom plugin to copy manifest and icons
const copyExtensionFiles = () => ({
  name: 'copy-extension-files',
  closeBundle() {
    // Copy manifest.json
    copyFileSync('manifest.json', 'dist/manifest.json');
    
    // Copy icons directory
    if (existsSync('icons')) {
      if (!existsSync('dist/icons')) {
        mkdirSync('dist/icons', { recursive: true });
      }
      const iconFiles = ['16.png', '48.png', '128.png'];
      iconFiles.forEach(icon => {
        if (existsSync(`icons/${icon}`)) {
          copyFileSync(`icons/${icon}`, `dist/icons/${icon}`);
        }
      });
    }
  }
});

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), copyExtensionFiles()],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                popup: resolve(__dirname, 'popup.html'),
                options: resolve(__dirname, 'options.html'),
                background: resolve(__dirname, 'src/background/background.ts'),
                content: resolve(__dirname, 'src/content/content.ts'),
            },
            output: {
                entryFileNames: (chunkInfo) => {
                    if (chunkInfo.name === 'background' || chunkInfo.name === 'content') {
                        return 'src/[name]/[name].js';
                    }
                    return 'assets/[name]-[hash].js';
                },
            },
        },
    },
});
