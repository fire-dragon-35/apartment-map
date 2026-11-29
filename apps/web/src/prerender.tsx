/**
 * Build only (vite.config.ts): each page rendered to HTML, so search engines, AI tools and link previews read the
 * text without running JavaScript. In the browser main.tsx renders the app over it. The map is left empty here (its
 * code needs a browser); data that comes from Supabase shows its loading state.
 */
import { themeToCssVars } from '@frame/themes';
import { FrameProvider } from '@frame/supabase';
import { cssVariables } from '@lk/shared';
import { renderToString } from 'react-dom/server';
import { appTheme } from './app/theme.ts';
import { Site } from './app/Site.tsx';
import type { RouteId } from './app/useRoute.ts';

/** The page as the browser shows it before any data arrives. */
export function render(route: RouteId, path: string): string {
  // the few reads of the address during the first render (e.g. Stripe's ?checkout=success) see this page, no query
  Object.assign(globalThis, { location: { pathname: path, search: '', hash: '', origin: 'https://enkellgh.se' } });
  return renderToString(<FrameProvider><Site route={route} map={null} /></FrameProvider>);
}

/** What main.tsx sets on <html> at start (theme variables and attributes): in the HTML already, so the first paint is right. */
export function rootAttributes(): string {
  const style = Object.entries({ ...themeToCssVars(appTheme), ...cssVariables() }).map(([k, v]) => `${k}: ${v}`).join('; ');
  return `style="${style.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" data-theme-mode="light" data-theme="${appTheme.name}"`;
}
