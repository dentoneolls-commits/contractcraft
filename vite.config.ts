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

          // Rewrite sitemap.xml and robots.txt origin automatically when deployed to Vercel or a custom APP_URL
          const rawTarget =
            process.env.VITE_SITE_URL?.trim() ||
            (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL' ? process.env.APP_URL.trim() : '') ||
            (process.env.VERCEL_PROJECT_PRODUCTION_URL
              ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
              : '') ||
            (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '');

          if (rawTarget && /^https?:\/\//i.test(rawTarget)) {
            const targetOrigin = rawTarget.replace(/\/+$/, '');
            const defaultOrigin =
              'https://ais-pre-bxke3gehjaunoxcmsegkzr-721599435320.europe-west2.run.app';
            for (const fileName of ['sitemap.xml', 'robots.txt']) {
              const targetPath = path.join(distDir, fileName);
              if (fs.existsSync(targetPath)) {
                const updated = fs
                  .readFileSync(targetPath, 'utf8')
                  .replaceAll(defaultOrigin, targetOrigin);
                fs.writeFileSync(targetPath, updated, 'utf8');
              }
            }
          }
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
