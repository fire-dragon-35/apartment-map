import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { build, defineConfig, loadEnv, type Plugin, type ResolvedConfig } from 'vite';
import { AREAS } from '../../packages/shared/src/domain/areas.ts';
import { areaHead, PAGES, SITE, type Page } from './src/app/pages.ts';
import { areaStats, HISTORY_COLUMNS, STATS_COLUMNS, type AreaData, type HistoryRow, type StatsRow } from './src/features/areas/stats.ts';
import type { RouteId } from './src/app/useRoute.ts';

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** index.html with one page's head (src/app/pages.ts). */
const withHead = (html: string, page: Page) => html
  .replace(/<title>[^<]*<\/title>/, `<title>${attr(page.title)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*"/, `$1${attr(page.description)}"`)
  .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${SITE}${page.path}"`)
  .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${SITE}${page.path}"`)
  .replace('</title>', page.index ? '</title>' : '</title>\n    <meta name="robots" content="noindex" />');

/**
 * This morning's listings for the area pages, read with the same public key the browser uses. The worker starts a
 * new build after each run (Cloudflare deploy hook), so the numbers are a day old at most. Without the key or on an
 * error the pages are built without numbers.
 */
async function fetchAreaData(env: Record<string, string>): Promise<AreaData | null> {
  const base = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_ANON_KEY;
  if (!base || !key) return null;
  const all = async <T,>(view: string, columns: string, order: string): Promise<T[]> => {
    const rows: T[] = [];
    for (let offset = 0; ; offset += 1000) {
      const res = await fetch(`${base}/rest/v1/${view}?select=${columns}&order=${order}&limit=1000&offset=${offset}`,
        { headers: { apikey: key, Authorization: `Bearer ${key}` } });
      if (!res.ok) throw new Error(`${view}: HTTP ${res.status}`);
      const page = await res.json() as T[];
      rows.push(...page);
      if (page.length < 1000) return rows;
    }
  };
  try {
    const rows = await all<StatsRow>('listings_karlaplan', STATS_COLUMNS, 'id');
    // the history view comes with a migration: until it is pushed, the pages show today's numbers only
    const past = await all<HistoryRow>('listing_history', HISTORY_COLUMNS, 'first_seen,lat,lon').catch((e: unknown) => {
      console.warn(`area pages without history: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    });
    return areaStats(rows, new Date().toISOString(), past);
  } catch (e) {
    console.warn(`area pages without numbers: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/** The page Cloudflare answers any unknown path with, status 404. */
const NOT_FOUND: Page = { path: '/', title: 'Sidan finns inte · EnkelLGH', description: '', index: false };

/**
 * Every page gets what search engines, AI tools and link previews read before any JavaScript runs: its own head and
 * its text, rendered by React at build time (src/prerender.tsx). index.html is the landing page; `karta.html`,
 * `om.html`, … sit next to it (Cloudflare serves `/om` from `om.html`), `404.html` says `Sidan finns inte`, and
 * sitemap.xml lists the pages meant for search, and llms.txt describes them for AI tools (one line per page).
 */
function pages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'lk-pages',
    configResolved: c => { config = c; },
    transformIndexHtml: { order: 'post', handler: h => withHead(h, PAGES.hem) },
    async writeBundle() {
      if (config.build.ssr) return; // the render build below
      const outDir = resolve(config.root, config.build.outDir);
      // inside the app, so the rendered module finds react and the rest in node_modules
      const tmp = resolve(config.root, 'node_modules/.cache/lk-prerender');
      await build({
        configFile: config.configFile, mode: config.mode, logLevel: 'warn',
        build: { ssr: resolve(config.root, 'src/prerender.tsx'), outDir: tmp, emptyOutDir: true,
          rollupOptions: { output: { entryFileNames: 'prerender.mjs' } } },
      });
      const { render, themeCss, THEME_ATTRIBUTES } = await import(pathToFileURL(resolve(tmp, 'prerender.mjs')).href) as typeof import('./src/prerender.tsx');
      // the theme rule last in the head, so it wins over the stylesheet's defaults until main.tsx sets the same values
      const template = readFileSync(resolve(outDir, 'index.html'), 'utf8')
        .replace('<html lang="sv">', `<html lang="sv" ${THEME_ATTRIBUTES}>`)
        .replace('</head>', `  <style>${themeCss()}</style>\n  </head>`);
      // data-route: the page this HTML is, so main.tsx knows whether it can take it over
      const page = (route: RouteId, head: Page) => withHead(template, head)
        .replace('<div id="root"></div>', `<div id="root" data-route="${route}">${render(route, head.path)}</div>`);
      // the area pages: rendered with the numbers, which they also carry as JSON for the browser to take over with
      const data = await fetchAreaData(loadEnv(config.mode, config.envDir ?? config.root, 'VITE_'));
      (globalThis as { __LK_AREAS__?: AreaData | null }).__LK_AREAS__ = data;
      const json = `<script id="lk-areas" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
      const areaPages = AREAS.map(a => areaHead(a, data?.areas[a.slug]));
      mkdirSync(resolve(outDir, 'stockholm'), { recursive: true });
      for (const p of [PAGES.stockholm, ...areaPages]) writeFileSync(resolve(outDir, `${p.path.slice(1)}.html`), page('stockholm', p).replace('</body>', `${json}\n  </body>`));
      for (const [id, p] of Object.entries(PAGES) as [keyof typeof PAGES, Page][]) {
        if (id === 'stockholm') continue;
        writeFileSync(resolve(outDir, p.path === '/' ? 'index.html' : `${p.path.slice(1)}.html`), page(id, p));
      }
      writeFileSync(resolve(outDir, '404.html'), page('okand', NOT_FOUND));
      rmSync(tmp, { recursive: true, force: true });
      const indexed = [...Object.values(PAGES), ...areaPages].filter(p => p.index);
      const urls = indexed.map(p => `  <url><loc>${SITE}${p.path}</loc></url>`);
      writeFileSync(resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
      const lines = indexed.filter(p => p.path !== '/').map(p => `- [${p.title.split(' · ')[0]}](${SITE}${p.path}): ${p.description}`);
      writeFileSync(resolve(outDir, 'llms.txt'), `# EnkelLGH\n\n> ${PAGES.hem.description}\n\n## Sidor\n\n${lines.join('\n')}\n`);
    },
  };
}

export default defineConfig({
  plugins: [react(), pages()],
  build: { sourcemap: false, target: 'es2022' },
});
