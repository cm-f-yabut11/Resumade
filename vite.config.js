import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { KOFI_URL } from './src/site.js';

// Render sets RENDER_EXTERNAL_URL at build time. Set SITE_URL yourself if you add a custom domain.
const SITE = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');

// Fills in absolute URLs and the Ko-fi link, and writes robots.txt and sitemap.xml.
const seo = () => ({
  name: 'seo',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      // Without a site address, drop the tags that need one instead of publishing wrong URLs.
      if (!SITE) html = html.replace(/^.*%SITE_URL%.*\n/gm, '');
      html = html.replaceAll('%SITE_URL%', SITE);
      return html.replace(/<!--kofi-->([\s\S]*?)<!--\/kofi-->/g, (m, inner) => (KOFI_URL ? inner.replaceAll('%KOFI_URL%', KOFI_URL) : ''));
    }
  },
  generateBundle() {
    const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
    emit('robots.txt', 'User-agent: *\nAllow: /\n' + (SITE ? '\nSitemap: ' + SITE + '/sitemap.xml\n' : ''));
    if (SITE) emit('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + ['/', '/about.html'].map(p => '  <url><loc>' + SITE + p + '</loc></url>').join('\n') + '\n</urlset>\n');
  }
});

export default defineConfig({
  plugins: [react(), seo()],
  build: { rollupOptions: { input: { main: 'index.html', about: 'about.html' } } }
});
