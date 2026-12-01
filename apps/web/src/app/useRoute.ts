import { useEffect, useState } from 'react';
import { areaBySlug, areaHead, PAGES, SITE, type Page, type PageId } from './pages.ts';
import { areaData } from '../features/areas/stats.ts';

export type RouteId = PageId | 'okand';

export const ROUTES = Object.fromEntries(Object.entries(PAGES).map(([id, p]) => [id, p.path])) as Record<PageId, string>;

/** A section of a page, as `/om#kontakt`: the page is `om`, the section the element with id `kontakt`. */
export const section = (route: PageId, id: string) => `${ROUTES[route]}#${id}`;

const parse = (pathname: string): RouteId => {
  const first = pathname.split('/').filter(Boolean)[0] ?? '';
  if (first === '') return 'hem';
  return first in PAGES && first !== 'hem' ? (first as PageId) : 'okand';
};

/** Links from before paths (`/#/om/kontakt`, until 28 nov 2026: bookmarks, sent emails) become the path (`/om#kontakt`) in place. */
function upgradeHashLink() {
  if (!location.hash.startsWith('#/')) return;
  const [path = '', query] = location.hash.slice(2).split('?');
  const [page = '', id] = path.split('/');
  history.replaceState(null, '', `/${page}${query ? `?${query}` : location.search}${id ? `#${id}` : ''}`);
}

/** The page of this address, after an old `#/` link is rewritten. */
export function currentRoute(): RouteId {
  upgradeHashLink();
  return parse(location.pathname);
}

/** The head for this page: tab title, description, canonical URL; a page that does not exist is kept out of search. */
function setHead(route: RouteId) {
  const area = route === 'stockholm' ? areaBySlug(location.pathname.split('/').filter(Boolean)[1]) : null;
  const page: Page | null = area ? areaHead(area, areaData()?.areas[area.slug]) : route === 'okand' ? null : PAGES[route];
  document.title = page?.title ?? 'Sidan finns inte · EnkelLGH';
  document.querySelector('meta[name="description"]')?.setAttribute('content', page?.description ?? '');
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + (page?.path ?? '/'));
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', SITE + (page?.path ?? '/'));
  let robots = document.querySelector('meta[name="robots"]');
  if (!page?.index) {
    robots ??= document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'robots' }));
    robots.setAttribute('content', 'noindex');
  } else robots?.remove();
}

/** After a render, scroll to the section named in the hash, if any. */
function scrollToSection() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
}

/**
 * A click on a link to a page of this site changes the URL without loading the page again (no router library). Left
 * clicks only: a new tab, a download or another site goes to the browser.
 */
function onLinkClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element | null)?.closest?.('a');
  if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin || parse(a.pathname) === 'okand') return;
  // the area pages carry this morning's numbers in their own HTML: load them as pages
  if (parse(a.pathname) === 'stockholm') return;
  e.preventDefault();
  history.pushState(null, '', a.pathname + a.search + a.hash);
  dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * The page from the URL path. The server answers every path with the app (Cloudflare `single-page-application`), and
 * each page also has its own HTML file with its head, built by vite.config.ts. A page change starts at the top.
 */
export function useRoute(): RouteId {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => setHead(route), [route]);
  useEffect(() => {
    scrollToSection();
    const onChange = () => { upgradeHashLink(); setRoute(parse(location.pathname)); scrollTo(0, 0); scrollToSection(); };
    addEventListener('popstate', onChange);
    addEventListener('hashchange', onChange);
    document.addEventListener('click', onLinkClick);
    return () => {
      removeEventListener('popstate', onChange);
      removeEventListener('hashchange', onChange);
      document.removeEventListener('click', onLinkClick);
    };
  }, []);
  return route;
}
