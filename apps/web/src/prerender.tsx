/**
 * Build only (vite.config.ts): each page rendered to HTML, so search engines, AI tools and link previews read the
 * text without running JavaScript. In the browser main.tsx takes that HTML over (the map page: draws it anew). Data
 * that comes from Supabase shows its loading state, as in the browser's first render.
 */
import { Page, Panel } from '@frame/core';
import { themeToCssVars } from '@frame/themes';
import { cssVariables, DEFAULT_FILTERS } from '@lk/shared';
import { renderToString } from 'react-dom/server';
import { Header } from './features/filters/Header.tsx';
import { SortBar } from './features/listings/SortBar.tsx';
import { DEFAULT_SORT } from './features/listings/sort.ts';
import { Legend } from './features/map/Legend.tsx';
import mapStyles from './features/map/MapView.module.css';
import { PinBar } from './features/pins/PinBar.tsx';
import { CENTRUM_PIN } from './features/pins/usePins.ts';
import { Providers } from './app/Providers.tsx';
import { Site } from './app/Site.tsx';
import { appTheme } from './app/theme.ts';
import type { RouteId } from './app/useRoute.ts';

const none = () => {};

/**
 * The map page as it first appears, before listings load: title, filters, pin bar, legend and sort, and the map's
 * box at its size so nothing moves when the map comes. The map and the cards need a browser (Leaflet).
 */
function MapStandIn() {
  return (
    <Page>
      <Page.Header>
        <Header filters={DEFAULT_FILTERS} onFilters={none} shown={0} newCount={0} loaded={false} error={null} canHide={false}>
          <PinBar pins={[CENTRUM_PIN]} canEdit={false} onReset={none} placing={false} onPlacing={none} alerts={false} onSave={none} saved={false} error={null} />
        </Header>
      </Page.Header>
      <Page.Content>
        <Panel flush aria-label="Karta"><div className={mapStyles.map} /></Panel>
        <Legend />
        <Panel flush aria-label="Annonser"><SortBar sort={DEFAULT_SORT} onSort={none} /></Panel>
      </Page.Content>
    </Page>
  );
}

/** The page as the browser shows it before any data arrives. */
export function render(route: RouteId, path: string): string {
  // the few reads of the address during the first render (e.g. Stripe's ?checkout=success) see this page, no query
  Object.assign(globalThis, { location: { pathname: path, search: '', hash: '', origin: 'https://enkellgh.se' } });
  return renderToString(<Providers><Site route={route} map={<MapStandIn />} /></Providers>);
}

/**
 * What main.tsx sets on <html> at start, as a style rule for the head, so the first paint is right. A rule, not a
 * style attribute on <html>: that attribute is long and would push `<meta charset>` past the first 1024 bytes.
 */
export function themeCss(): string {
  const vars = Object.entries({ ...themeToCssVars(appTheme), ...cssVariables() }).map(([k, v]) => `${k}: ${v};`).join(' ');
  return `:root { ${vars.replace(/</g, '')} }`;
}

export const THEME_ATTRIBUTES = `data-theme-mode="light" data-theme="${appTheme.name}"`;
