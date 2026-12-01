import type { ReactNode } from 'react';
import { AppShell, Container } from '@frame/core';
import { Footer } from '../features/shell/Footer.tsx';
import { Navbar } from '../features/shell/Navbar.tsx';
import { Landing } from '../features/landing/Landing.tsx';
import { ComingSoon } from '../features/shell/ComingSoon.tsx';
import { About } from '../features/shell/About.tsx';
import { Account } from '../features/shell/Account.tsx';
import { PlusPage } from '../features/plus/PlusPage.tsx';
import { GuidePage } from '../features/guides/GuidePage.tsx';
import { HYRESRATT } from '../features/guides/guides.ts';
import { PAGES } from './pages.ts';
import { AreasPage } from '../features/areas/AreasPage.tsx';
import type { RouteId } from './useRoute.ts';

/**
 * The frame around every page: navbar on top and footer below (both always wide). The map page keeps its one narrow
 * column (DESIGN.md §4), the rest are wide. The map comes in as `map`, so the build can render the other pages to
 * HTML without the map's browser-only code (src/prerender.tsx).
 */
export function Site({ route, map }: { route: RouteId; map: ReactNode }) {
  return (
    <AppShell navigation={<Navbar route={route} />} footer={<Footer />}>
      {route === 'karta' ? <Container size="default">{map}</Container>
        : route === 'hem' ? <Landing />
        : route === 'om' ? <About />
        : route === 'plus' ? <PlusPage />
        : route === 'stockholm' ? <AreasPage />
        : route === 'hyresratt-stockholm' ? <GuidePage guide={HYRESRATT} path={PAGES[route].path} />
        : route === 'konto' ? <Account />
        : <ComingSoon />}
    </AppShell>
  );
}
