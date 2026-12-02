import { useEffect, useState } from 'react';
import { Stack } from '@frame/core';
import { Button, Dialog, Field, Input, Text } from '@frame/ui';
import type { Listing } from './Listing.ts';
import { NOTE_MAX } from './useNotes.ts';

/** Write, change or remove the note on one listing (Plus). Saving empty text removes it. */
export function NoteDialog({ listing, onSave, onClose }: { listing: Listing | null; onSave: (id: number, text: string) => void; onClose: () => void }) {
  const [text, setText] = useState('');
  useEffect(() => setText(listing?.note ?? ''), [listing]);
  if (!listing) return null;
  const done = (t: string) => { onSave(listing.id, t); onClose(); };
  return (
    <Dialog open onClose={onClose} title={`Anteckning: ${listing.street ?? listing.sourceName}`}>
      <form onSubmit={e => { e.preventDefault(); done(text); }}>
        <Stack gap={3}>
          <Field label="Bara du ser den">
            {p => <Input {...p} value={text} maxLength={NOTE_MAX} placeholder="Visning lör 14, ringde i dag …" onChange={e => setText(e.target.value)} />}
          </Field>
          <Text size="xs" tone="muted">{text.length} / {NOTE_MAX}</Text>
          <Stack direction="row" gap={2} wrap>
            <Button type="submit">Spara</Button>
            {listing.note && <Button type="button" variant="ghost" onClick={() => done('')}>Ta bort</Button>}
            <Button type="button" variant="ghost" onClick={onClose}>Avbryt</Button>
          </Stack>
        </Stack>
      </form>
    </Dialog>
  );
}
