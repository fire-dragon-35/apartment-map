import { Hero } from '@frame/site';
import { ButtonLink } from '@frame/ui';
import { ROUTES } from '../../app/useRoute.ts';
import { Cities } from './Cities.tsx';
import { Plus } from './Plus.tsx';

/**
 * The hero sells a feeling backed by a fact: hope (a home without the queue), relief (one place instead of five),
 * control (the real restid, a fair price). Every claim is checkable; no superlatives.
 */
const TITLE = 'Hitta hem i Stockholm, utan nio år i kö.';
const LEAD = 'Alla hyresannonser på en karta. Gratis, utan konto.';
const POINTS = [
  { title: 'Stäng de andra flikarna', text: 'Bostadsförmedlingen, HomeQ, Qasa, Samtrygg och Facebookgrupperna på ett ställe, uppdaterat varje morgon.' },
  { title: 'Se restiden innan du åker på visning', text: 'Varje annons visar minuterna till T-Centralen, eller till jobbet, skolan eller någon du vill bo nära.' },
  { title: 'Se direkt om hyran är rimlig', text: 'Färgen på pricken visar priset per kvadratmeter, från grönt till rött.' },
];

/** The landing page: Frame blocks only, so spacing and type come from Frame. */
export function Landing() {
  return (
    <>
      <Hero align="center" size="narrow" title={TITLE} lead={LEAD} points={POINTS}
        actions={<ButtonLink href={ROUTES.karta}>Öppna kartan</ButtonLink>} />
      <Cities />
      <Plus />
    </>
  );
}
