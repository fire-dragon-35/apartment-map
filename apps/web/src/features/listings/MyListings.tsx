import { useEffect, useState } from 'react';
import { Panel, Stack } from '@frame/core';
import { Heading, Text } from '@frame/ui';
import { useSupabase } from '@frame/supabase';
import { fmt, SEP, SOURCE_NAMES, type Source } from '@lk/shared';
import { useMarks, type Mark } from './useMarks.ts';
import { viewingLabel } from './viewing.ts';
import styles from './MyListings.module.css';

interface Row { id: number; street: string | null; area: string | null; rent: number | null; rooms: number | null; m2: number | null; source: string; url: string }

/** One listing the user marked: address and rent, then when (the viewing, or the day it was marked) and the facts. */
function Item({ mark, row }: { mark: Mark; row: Row | undefined }) {
  const when = mark.kind === 'visning' && mark.viewingAt ? `Visning ${viewingLabel(mark.viewingAt)}` : `Sökt ${fmt.datum(mark.at.slice(0, 10))}`;
  if (!row) return <div className={styles.row}><Text size="sm" tone="muted">{when}{SEP}annonsen är borttagen</Text></div>;
  const facts = [row.rooms ? fmt.rum(row.rooms) : null, row.m2 ? fmt.storlek(row.m2) : null, SOURCE_NAMES[row.source as Source] ?? row.source].filter(Boolean).join(SEP);
  return (
    <a className={styles.row} href={row.url} rel="noopener" data-past={mark.kind === 'visning' && mark.viewingAt! < new Date().toISOString() || undefined}>
      <span className={styles.top}>
        <Text as="span" size="md" weight="semibold">{row.street ?? row.area ?? 'Annons'}</Text>
        <Text as="span" size="md">{row.rent ? `${row.rent.toLocaleString('sv-SE')} kr` : ''}</Text>
      </span>
      <Text as="span" size="sm" tone="secondary">{when}{SEP}{facts}</Text>
    </a>
  );
}

/**
 * Konto (Plus): exactly which listings the user has booked a viewing for (soonest first, past ones faded) and has
 * applied for (newest first), each linking to the listing at its source.
 */
export function MyListings() {
  const client = useSupabase();
  const { marks } = useMarks();
  const [rows, setRows] = useState<Map<number, Row>>(new Map());
  const all = [...marks];
  const viewings = all.filter(([, m]) => m.kind === 'visning').sort((a, b) => (a[1].viewingAt ?? '').localeCompare(b[1].viewingAt ?? ''));
  // a booked viewing was applied for first: Sökta holds them too, Visningar is the part with a time
  const applied = all.filter(([, m]) => m.kind === 'sokt' || m.kind === 'visning').sort((a, b) => b[1].at.localeCompare(a[1].at));
  const ids = applied.map(([id]) => id).join(',');

  useEffect(() => {
    if (!ids) return;
    void client.from('listings_karlaplan').select('id,street,area,rent,rooms,m2,source,url').in('id', ids.split(',').map(Number))
      .then(({ data }) => setRows(new Map((data ?? []).map(r => [r.id, r as Row]))));
  }, [client, ids]);

  const list = (title: string, items: [number, Mark][]) => items.length > 0 && (
    <Stack as="section" gap={2}>
      <Heading level={2}>{title} ({items.length})</Heading>
      <Panel flush>{items.map(([id, m]) => <Item key={id} mark={m} row={rows.get(id)} />)}</Panel>
    </Stack>
  );
  return <>{list('Visningar', viewings)}{list('Sökta', applied)}</>;
}
