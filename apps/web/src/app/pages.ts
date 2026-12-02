/**
 * The site's pages: path, browser-tab title and search description. One place for both the running app (useRoute
 * sets the head on every page change) and the build (vite.config.ts writes one HTML file per page with this head,
 * and sitemap.xml from the pages with `index`). Plain data: the Vite config imports it.
 */
import { AREAS, type Area } from '../../../../packages/shared/src/domain/areas.ts';
import type { AreaStats } from '../features/areas/stats.ts';

export const SITE = 'https://enkellgh.se';

export interface Page { path: string; title: string; description: string; index: boolean }

export const PAGES = {
  hem: {
    path: '/',
    title: 'EnkelLGH · Alla hyresannonser i Stockholm på en karta',
    description: 'Hitta hem i Stockholm utan nio år i kö: annonser från Bostadsförmedlingen, HomeQ, Qasa och fler på en karta, med restid och pris per kvadratmeter. Gratis.',
    index: true,
  },
  karta: {
    path: '/karta',
    title: 'Hyreslägenheter i Stockholm på karta · EnkelLGH',
    description: 'Lediga hyreslägenheter i Stockholm från flera sajter på en karta. Filtrera på hyra, storlek, pris per kvadratmeter och restid till centrum.',
    index: true,
  },
  plus: {
    path: '/plus',
    title: 'EnkelLGH Plus · Var först på nya hyresannonser i Stockholm',
    description: 'Restid till ditt jobb, mejl om nya annonser varje morgon och koll på dina ansökningar och visningar. 99 kr i månaden, avsluta när du vill.',
    index: true,
  },
  'hyresratt-stockholm': {
    path: '/hyresratt-stockholm',
    title: 'Så får du hyresrätt i Stockholm snabbt · EnkelLGH',
    description: 'Kötiden i Stockholm är nästan 9 år. Så kommer du förbi den: hyresvärdar utan kö, nyproduktion, att svara först på nya annonser och andrahand som mellanlandning.',
    index: true,
  },
  stockholm: {
    path: '/stockholm',
    title: 'Lediga hyresrätter i Stockholm per område · EnkelLGH',
    description: `Lediga hyreslägenheter i ${AREAS.length} områden i Stockholm och grannkommunerna: antal, medianhyra, kr/m² och restid till T-Centralen, uppdaterat varje morgon.`,
    index: true,
  },
  om: {
    path: '/om',
    title: 'Så fungerar EnkelLGH · Annonser, restid, frågor och villkor',
    description: 'Varifrån annonserna kommer och hur ofta, hur restiden och priset per kvadratmeter räknas, vanliga frågor, kontakt, integritetspolicy och villkor.',
    index: true,
  },
  konto: {
    path: '/konto',
    title: 'Konto · EnkelLGH',
    description: 'Logga in på EnkelLGH med Google eller en länk till din e-post.',
    index: false,
  },
} satisfies Record<string, Page>;

export type PageId = keyof typeof PAGES;

export const areaPath = (a: Area) => `${PAGES.stockholm.path}/${a.slug}`;
export const areaBySlug = (slug: string | undefined) => AREAS.find(a => a.slug === slug) ?? null;

/** An area page's head; with the build's numbers when there are any. Indexed only with enough listings to be useful. */
export function areaHead(a: Area, s: AreaStats | undefined): Page {
  const facts = s && s.count
    ? `${s.count} lediga hyreslägenheter ${a.in} just nu, från ${s.sources} sajter.${s.medianRent ? ` Medianhyra ${s.medianRent.toLocaleString('sv-SE')} kr` : ''}${s.medianMinutes ? `, ${s.medianMinutes} min till T-Centralen` : ''}.`
    : `Lediga hyreslägenheter ${a.in} från flera sajter.`;
  return {
    path: areaPath(a),
    title: `Lediga hyresrätter ${a.in} · EnkelLGH`,
    description: `${facts} Uppdateras varje morgon.`.replace('..', '.'),
    index: (s?.count ?? 0) >= 5,
  };
}
