import { useEffect, useState } from 'react';
import { Stack } from '@frame/core';
import { Heading, Text } from '@frame/ui';
import { useSupabase } from '@frame/supabase';
import { useNotes } from './useNotes.ts';
import { viewingLabel } from './viewing.ts';

interface Row { id: number; street: string | null; url: string }

/** Konto (Plus): the viewings the user has booked from now on, soonest first, each with the listing's address and link. */
export function Viewings() {
  const client = useSupabase();
  const { notes } = useNotes();
  const [rows, setRows] = useState<Map<number, Row>>(new Map());
  const now = new Date().toISOString();
  const coming = [...notes].filter(([, m]) => m.viewingAt && m.viewingAt > now).sort((a, b) => a[1].viewingAt!.localeCompare(b[1].viewingAt!));
  const ids = coming.map(([id]) => id).join(',');

  useEffect(() => {
    if (!ids) return;
    void client.from('listings_karlaplan').select('id,street,url').in('id', ids.split(',').map(Number))
      .then(({ data }) => setRows(new Map((data ?? []).map(r => [r.id, r]))));
  }, [client, ids]);

  if (!coming.length) return null;
  return (
    <Stack as="section" gap={2}>
      <Heading level={2}>Kommande visningar</Heading>
      {coming.map(([id, m]) => {
        const r = rows.get(id);
        return (
          <Text key={id} size="sm">
            <strong>{viewingLabel(m.viewingAt!)}</strong> · {r ? <a href={r.url} rel="noopener">{r.street ?? 'Annonsen'}</a> : 'Annonsen är borttagen'}
          </Text>
        );
      })}
    </Stack>
  );
}
