import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { PAGES, SITE, type Page } from './src/app/pages.ts';

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** index.html with one page's head (src/app/pages.ts). */
const withHead = (html: string, page: Page) => html
  .replace(/<title>[^<]*<\/title>/, `<title>${attr(page.title)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*"/, `$1${attr(page.description)}"`)
  .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${SITE}${page.path}"`)
  .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${SITE}${page.path}"`)
  .replace('</title>', page.index ? '</title>' : '</title>\n    <meta name="robots" content="noindex" />');

/**
 * Every page gets the head search engines and link previews read before any JavaScript runs: index.html is the
 * landing page, and `karta.html`, `om.html`, … are written next to it (Cloudflare serves `/om` from `om.html`), plus
 * sitemap.xml with the pages that are meant for search.
 */
function pages(): Plugin {
  let outDir = '';
  return {
    name: 'lk-pages',
    configResolved: c => { outDir = resolve(c.root, c.build.outDir); },
    transformIndexHtml: { order: 'post', handler: h => withHead(h, PAGES.hem) },
    writeBundle() {
      const html = readFileSync(resolve(outDir, 'index.html'), 'utf8');
      for (const page of Object.values(PAGES)) {
        if (page.path !== '/') writeFileSync(resolve(outDir, `${page.path.slice(1)}.html`), withHead(html, page));
      }
      const urls = Object.values(PAGES).filter(p => p.index).map(p => `  <url><loc>${SITE}${p.path}</loc></url>`);
      writeFileSync(resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
    },
  };
}

export default defineConfig({
  plugins: [react(), pages()],
  build: { sourcemap: false, target: 'es2022' },
});
