import { useEffect, useState } from 'react';
import { Panel, Stack } from '@frame/core';
import { ButtonLink, Heading, Table, Text } from '@frame/ui';
import { JsonLd } from '@frame/site';
import { BillingPortalButton, CheckoutButton, useAuth, useSubscription } from '@frame/supabase';
import { ROUTES } from '../../app/useRoute.ts';
import { SITE } from '../../app/pages.ts';
import { ContentPage } from '../shell/ContentPage.tsx';
import { PlanCard } from './PlanCard.tsx';
import { COMPARE, PLAN } from './plan.ts';
import styles from './PlusPage.module.css';
import { SignIn } from './SignIn.tsx';

/** The plan as a product with its price, for search and AI answers. */
const PRODUCT = {
  '@context': 'https://schema.org', '@type': 'Product', name: 'EnkelLGH Plus', url: `${SITE}/plus`,
  description: PLAN.features.map(f => `${f.title}: ${f.text}`).join(' '),
  offers: { '@type': 'Offer', price: PLAN.price, priceCurrency: 'SEK', url: `${SITE}/plus` },
};

/** Back from Stripe with ?checkout=success: read once, then dropped from the address so a reload does not repeat it. */
function useJustPaid() {
  const [paid] = useState(() => new URLSearchParams(location.search).get('checkout') === 'success');
  useEffect(() => {
    if (paid) history.replaceState(null, '', location.pathname + location.hash);
  }, [paid]);
  return paid;
}

/** The webhook can land a few seconds after Stripe sends the user back: ask again every 2 s, for up to 30 s. */
function useWaitForActive(waiting: boolean) {
  const { active, refresh } = useSubscription();
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => {
    if (!waiting || active) return;
    const tick = setInterval(() => void refresh(), 2000);
    const stop = setTimeout(() => { clearInterval(tick); setGaveUp(true); }, 30_000);
    return () => { clearInterval(tick); clearTimeout(stop); };
  }, [waiting, active, refresh]);
  return { active, gaveUp };
}

function Welcome({ active, gaveUp }: { active: boolean; gaveUp: boolean }) {
  return (
    <Panel>
      <Stack gap={3} align="start">
        <Heading level={2}>{active ? 'Välkommen till Plus' : 'Betalningen gick igenom'}</Heading>
        <Text as="p" size="md" tone="secondary">
          {active
            ? 'Allt är klart. Flytta centrum till din egen plats, slå på mejl om nya träffar och markera det du sökt eller sållat bort.'
            : gaveUp ? 'Plus tar längre tid än vanligt att aktivera. Ladda om sidan om en minut.' : 'Vi aktiverar Plus, det tar några sekunder…'}
        </Text>
        {active && <ButtonLink href={ROUTES.karta}>Till kartan</ButtonLink>}
      </Stack>
    </Panel>
  );
}

/** Buying Plus, on one page: the plan, and in its card the one next step for this visitor (sign in, pay, or manage). */
export function PlusPage() {
  const { user, loading } = useAuth();
  const { active } = useSubscription();
  const justPaid = useJustPaid();
  const wait = useWaitForActive(justPaid);

  const signIn = (
    <Stack gap={3} align="center">
      <Heading level={3} as="h2">Logga in för att skaffa Plus</Heading>
      <Text as="p" tone="secondary" align="center">Med Google eller en länk till din e-post. Är du ny skapas kontot direkt.</Text>
      <SignIn />
    </Stack>
  );
  // the one next step, under the plan: sign in, pay, or manage. While the session is read, the sign-in holds its
  // place unseen: most visitors are signed out, so for them nothing moves (also not from the build's HTML)
  const next = loading ? <div className={styles.pending} aria-hidden inert>{signIn}</div>
    : !user ? signIn
    : (
      <Stack gap={2} align="center">
        {active
          ? <BillingPortalButton variant="secondary" returnPath="/plus">Hantera abonnemang</BillingPortalButton>
          : <CheckoutButton returnPath="/plus">Betala {PLAN.price} {PLAN.unit}</CheckoutButton>}
      </Stack>
    );

  return (
    <ContentPage title="Plus">
      {justPaid && <Welcome {...wait} />}
      <PlanCard />
      <JsonLd data={PRODUCT} />
      <Table<(typeof COMPARE)[number]> caption="Gratis och Plus" rowKey={r => r.what} rows={COMPARE} columns={[
        { key: 'what', header: '', cell: r => r.what },
        { key: 'free', header: 'Gratis', cell: r => (r.free ? '✓' : '–') },
        { key: 'plus', header: 'Plus', cell: () => '✓' },
      ]} />
      {next}
    </ContentPage>
  );
}
