import { Stack } from '@frame/core';
import { JsonLd, Stats } from '@frame/site';
import { ButtonLink, Heading, Table, Text } from '@frame/ui';
import { AREAS, fmt, SOURCE_NAMES, type Area, type Source } from '@lk/shared';
import { areaBySlug, areaPath, PAGES, SITE } from '../../app/pages.ts';
import { ROUTES } from '../../app/useRoute.ts';
import { ContentPage } from '../shell/ContentPage.tsx';
import { areaData, type AreaData, type AreaListing, type AreaStats } from './stats.ts';

const kr = (n: number | null) => (n === null ? '-' : `${n.toLocaleString('sv-SE')} kr`);
const updatedOn = (d: AreaData) => fmt.datum(d.updated.slice(0, 10));

/** `/stockholm`: every area with its numbers, the way into the area pages. */
function Overview({ data }: { data: AreaData | null }) {
  const total = data ? Object.values(data.areas).reduce((n, s) => n + s.count, 0) : 0;
  const ever = data?.since ? Object.values(data.areas).reduce((n, s) => n + (s.history?.count ?? 0), 0) : 0;
  return (
    <ContentPage title="Lediga hyresrätter i Stockholm"
      lead={data ? `${total.toLocaleString('sv-SE')} lediga hyreslägenheter i ${AREAS.length} områden, uppdaterat ${updatedOn(data)}${ever ? `, och ${ever.toLocaleString('sv-SE')} annonser sedan ${fmt.datum(data.since!)}` : ''}. Välj ett område för hyror, restid och de senaste annonserna.`
        : 'Välj ett område för hyror, restid och de senaste annonserna.'}>
      <Table<Area> caption="Områden" rowKey={a => a.slug} rows={AREAS} columns={[
        { key: 'name', header: 'Område', cell: a => <a href={areaPath(a)}>{a.name}</a> },
        { key: 'count', header: 'Lediga', cell: a => data?.areas[a.slug]?.count ?? '-' },
        ...(data?.since ? [{ key: 'total', header: `Sedan ${fmt.datum(data.since)}`, cell: (a: Area) => data.areas[a.slug]?.history?.count ?? '-' }] : []),
        { key: 'rent', header: 'Medianhyra', cell: a => kr(data?.areas[a.slug]?.medianRent ?? null) },
        { key: 'min', header: 'Till T-Centralen', cell: a => { const m = data?.areas[a.slug]?.medianMinutes; return m ? fmt.restid(m) : '-'; } },
      ]} />
    </ContentPage>
  );
}

function lead(a: Area, s: AreaStats | undefined, data: AreaData | null): string {
  if (!data || !s) return `Lediga hyreslägenheter ${a.in} från flera sajter, på en karta med restid och pris per kvadratmeter.`;
  if (!s.count) return `Inga lediga hyreslägenheter ${a.in} i morse (${updatedOn(data)}). Kartan visar läget i hela Stockholm.`;
  return `${s.count} lediga hyreslägenheter ${a.in} i morse (${updatedOn(data)}), från ${s.sources} sajter.`;
}

/** `/stockholm/<slug>`: one area's numbers from this morning's listings, its newest listings, and the way to the map. */
function AreaPage({ area, data }: { area: Area; data: AreaData | null }) {
  const s = data?.areas[area.slug];
  return (
    <ContentPage title={`Lediga hyresrätter ${area.in}`} lead={lead(area, s, data)}>
      {s && s.count > 0 && (
        <Stack as="section" gap={3}>
          <Heading level={2}>Lediga nu</Heading>
          <Stats label={`${area.name} nu`} items={[
            { value: String(s.count), label: 'annonser' },
            { value: kr(s.medianRent), label: 'medianhyra' },
            { value: s.medianKpm ? fmt.kpm(s.medianKpm) : '-', label: 'median per m²' },
            { value: s.medianMinutes ? fmt.restid(s.medianMinutes) : '-', label: 'till T-Centralen' },
          ]} />
        </Stack>
      )}
      {s?.history && data?.since && s.history.count > 0 && (
        <Stack as="section" gap={3}>
          <Heading level={2}>Alla annonser sedan {fmt.datum(data.since)}</Heading>
          <Stats label={`${area.name} sedan ${fmt.datum(data.since)}`} items={[
            { value: String(s.history.count), label: 'annonser' },
            { value: kr(s.history.medianRent), label: 'medianhyra' },
            { value: s.history.medianKpm ? fmt.kpm(s.history.medianKpm) : '-', label: 'median per m²' },
            { value: s.history.medianDays === null ? '-' : `${s.history.medianDays} d`, label: 'ute innan den togs bort' },
          ]} />
        </Stack>
      )}
      {s && s.latest.length > 0 && (
        <Stack as="section" gap={3}>
          <Heading level={2}>Senaste annonserna {area.in}</Heading>
          <Table<AreaListing> caption="Nyast först" rowKey={l => l.url} rows={s.latest} columns={[
            { key: 'street', header: 'Adress', cell: l => l.street ?? area.name },
            { key: 'size', header: 'Storlek', cell: l => [fmt.rum(l.rooms), l.m2 ? fmt.storlek(l.m2) : ''].filter(Boolean).join(', ') || '-' },
            { key: 'rent', header: 'Hyra', cell: l => kr(l.rent) },
            { key: 'source', header: 'Källa', cell: l => <a href={l.url} rel="noopener">{SOURCE_NAMES[l.source as Source] ?? l.source}</a> },
          ]} />
        </Stack>
      )}
      <Stack direction="row" gap={3} wrap>
        <ButtonLink href={ROUTES.karta}>Se alla på kartan</ButtonLink>
        <ButtonLink variant="secondary" href={ROUTES.stockholm}>Alla områden</ButtonLink>
      </Stack>
      <Text size="xs" tone="muted">Restiden är medianen för områdets annonser, med kollektivtrafik och gång till T-Centralen en vardagsmorgon.</Text>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Stockholm', item: SITE + PAGES.stockholm.path },
        { '@type': 'ListItem', position: 2, name: area.name, item: SITE + areaPath(area) },
      ] }} />
    </ContentPage>
  );
}

/** `/stockholm` and `/stockholm/<slug>`. An unknown slug shows the overview. */
export function AreasPage() {
  const data = areaData();
  const area = areaBySlug(location.pathname.split('/').filter(Boolean)[1]);
  return area ? <AreaPage area={area} data={data} /> : <Overview data={data} />;
}
