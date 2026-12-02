import { useCallback, useEffect, useState } from 'react';
import { useAuth, useSubscription, useSupabase } from '@frame/supabase';

export const NOTE_MAX = 300;

/**
 * Plus: the user's own notes on listings, table `listing_notes`. Saving empty text removes the note. A change shows
 * at once and is undone if the database refuses it. Without Plus there are none.
 */
export function useNotes() {
  const client = useSupabase();
  const { user } = useAuth();
  const { active } = useSubscription();
  const [notes, setNotes] = useState<ReadonlyMap<number, string>>(new Map());

  useEffect(() => {
    if (!user || !active) { setNotes(new Map()); return; }
    void client.from('listing_notes').select('listing_id,note').eq('user_id', user.id)
      .then(({ data }) => setNotes(new Map((data ?? []).map(r => [r.listing_id, r.note]))));
  }, [client, user, active]);

  const save = useCallback(async (id: number, text: string) => {
    if (!user) return;
    const before = notes.get(id), note = text.trim().slice(0, NOTE_MAX);
    const put = (n: string | undefined) => setNotes(s => { const m = new Map(s); if (n) m.set(id, n); else m.delete(id); return m; });
    put(note || undefined);
    const { error } = note
      ? await client.from('listing_notes').upsert({ user_id: user.id, listing_id: id, note, updated_at: new Date().toISOString() })
      : await client.from('listing_notes').delete().eq('user_id', user.id).eq('listing_id', id);
    if (error) put(before);
  }, [client, user, notes]);

  return { notes, save };
}
