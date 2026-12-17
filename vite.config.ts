import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {SEO_LANDING_PAGES} from './src/config/landingPagesConfig.ts';
import {RESOURCE_ARTICLES} from './src/config/resourcesConfig.ts';
import {SEO_CONFIG} from './src/config/seoConfig.ts';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteSeoIntoHtml(
  templateHtml: string,
  route: {path: string; title: string; description: string}
): string {
  const safeTitle = escapeHtmlAttr(route.title);
  const safeDesc = escapeHtmlAttr(route.description);
  const baseDomain = SEO_CONFIG.productionDomain.replace(/\/+$/, '');
  const hasRealDomain =
    Boolean(baseDomain) &&
    !baseDomain.includes('REPLACE_WITH_YOUR_DOMAIN') &&
    /^https?:\/\//i.test(baseDomain);
  const canonicalUrl = `${baseDomain}${route.path}`;

  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );

  if (hasRealDomain) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
    );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*REPLACE_WITH_YOUR_DOMAIN[^"]*"\s*\/>/, '');
  }

  return html;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and generates static SEO entry HTML per route
      // for Cloudflare Pages crawlers and direct URL loads.
      {
        name: 'copy-unbundled-src-assets-and-seo-routes',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const rootHtmlPath = path.resolve(distDir, 'index.html');
          if (fs.existsSync(rootHtmlPath)) {
            const baseHtml = fs.readFileSync(rootHtmlPath, 'utf8');
            const rootRouteHtml = injectRouteSeoIntoHtml(baseHtml, {
              path: '/',
              title: SEO_CONFIG.defaultTitle,
              description: SEO_CONFIG.defaultDescription,
            });
            fs.writeFileSync(rootHtmlPath, rootRouteHtml, 'utf8');

            const staticRoutes: Array<{
              path: string;
              title: string;
              description: string;
            }> = [
              ...SEO_LANDING_PAGES.map((p) => ({
                path: p.path,
                title: p.seoTitle,
                description: p.seoDescription,
              })),
              {
                path: '/resources',
                title:
                  'Small Business Guides, Trackers & Tutorials | NeatGrid',
                description:
                  'Practical step-by-step guides with real worked numbers for shop daily sales, customer credit, expenses, inventory, freelancer finances, and cash flow.',
              },
              ...RESOURCE_ARTICLES.map((a) => ({
                path: a.path,
                title: a.seoTitle,
                description: a.seoDescription,
              })),
            ];

            for (const route of staticRoutes) {
              const relDir = route.path.replace(/^\/+/, '');
              const outDir = path.resolve(distDir, relDir);
              fs.mkdirSync(outDir, {recursive: true});
              const routeHtml = injectRouteSeoIntoHtml(baseHtml, route);
              fs.writeFileSync(path.resolve(outDir, 'index.html'), routeHtml, 'utf8');
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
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
