import { Stack } from '@frame/core';
import { JsonLd } from '@frame/site';
import { ButtonLink, Heading, Text } from '@frame/ui';
import { ROUTES } from '../../app/useRoute.ts';
import { SITE } from '../../app/pages.ts';
import { Article } from '../shell/Article.tsx';
import { ContentPage } from '../shell/ContentPage.tsx';
import type { Guide } from './guides.ts';

/** A guide: the answer in the lead, one section per step, the sources it rests on, and the way to the map. */
export function GuidePage({ guide, path }: { guide: Guide; path: string }) {
  return (
    <ContentPage title={guide.title} lead={guide.lead}>
      <Article sections={guide.sections} />
      <Stack gap={2} align="start">
        <ButtonLink href={ROUTES.karta}>Öppna kartan</ButtonLink>
      </Stack>
      <Stack as="section" gap={2}>
        <Heading level={2}>Källor</Heading>
        <Text size="xs" tone="muted">Kontrollerade {guide.checked}.</Text>
        {guide.sources.map(s => <Text key={s.href} size="sm" tone="secondary"><a href={s.href}>{s.label}</a></Text>)}
      </Stack>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.lead,
        inLanguage: 'sv-SE', url: SITE + path, publisher: { '@id': `${SITE}/#org` } }} />
    </ContentPage>
  );
}
