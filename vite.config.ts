import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Injects built static asset paths (JS/CSS chunks) into dist/sw.js so the
      // Cache-First Service Worker precaches the entire application bundle for
      // total blankspot offline resilience immediately upon installation.
      {
        name: 'inject-sw-precache-manifest',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const swPath = path.resolve(distDir, 'sw.js');
          const assetsDir = path.resolve(distDir, 'assets');
          if (!fs.existsSync(swPath)) {
            return;
          }
          const assetUrls: string[] = [];
          if (fs.existsSync(assetsDir)) {
            for (const file of fs.readdirSync(assetsDir)) {
              if (/\.(js|css|svg|png|woff2?|ico)$/i.test(file)) {
                assetUrls.push(`/assets/${file}`);
              }
            }
          }
          const swContent = fs.readFileSync(swPath, 'utf-8');
          const updated = swContent.replace(
            '/* __PRECACHE_MANIFEST__ */ []',
            JSON.stringify(assetUrls)
          );
          fs.writeFileSync(swPath, updated, 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
