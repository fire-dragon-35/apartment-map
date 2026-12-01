/**
 * The site's pages: path, browser-tab title and search description. One place for both the running app (useRoute
 * sets the head on every page change) and the build (vite.config.ts writes one HTML file per page with this head,
 * and sitemap.xml from the pages with `index`). Plain data: the Vite config imports it.
 */
export const SITE = 'https://enkellgh.se';

export interface Page { path: string; title: string; description: string; index: boolean }

export const PAGES = {
  hem: {
    path: '/',
    title: 'EnkelLGH · Hyresannonser i Stockholm på en karta',
    description: 'Hyresannonser från flera sajter samlade på en karta över Stockholm, med restid och pris per kvadratmeter. Kartan är gratis och kräver inget konto.',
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
    title: 'EnkelLGH Plus · Egen plats, sparad sökning och mejl om nya annonser',
    description: 'Med Plus räknas restiden från din egen plats, din sökning sparas och du får mejl om nya annonser som passar. Avsluta när du vill.',
    index: true,
  },
  'hyresratt-stockholm': {
    path: '/hyresratt-stockholm',
    title: 'Så får du hyresrätt i Stockholm snabbt · EnkelLGH',
    description: 'Kötiden i Stockholm är nästan 9 år. Så kommer du förbi den: hyresvärdar utan kö, nyproduktion, att svara först på nya annonser och andrahand som mellanlandning.',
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
