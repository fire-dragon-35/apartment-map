import { useCallback, useEffect, useState } from 'react';
import { useAuth, useSubscription, useSupabase } from '@frame/supabase';

export const NOTE_MAX = 300;

/** What the user keeps on one listing: a note, the viewing they booked, or both. */
export interface Mine { note: string; viewingAt: string | null }

/**
 * Plus: the user's own notes and booked viewings, table `listing_notes`. Saving no text and no time removes the row.
 * A change shows at once and is undone if the database refuses it. Without Plus there are none.
 */
export function useNotes() {
  const client = useSupabase();
  const { user } = useAuth();
  const { active } = useSubscription();
  const [notes, setNotes] = useState<ReadonlyMap<number, Mine>>(new Map());

  useEffect(() => {
    if (!user || !active) { setNotes(new Map()); return; }
    void client.from('listing_notes').select('listing_id,note,viewing_at').eq('user_id', user.id)
      .then(({ data }) => setNotes(new Map((data ?? []).map(r => [r.listing_id, { note: r.note, viewingAt: r.viewing_at }]))));
  }, [client, user, active]);

  const save = useCallback(async (id: number, mine: Mine) => {
    if (!user) return;
    const before = notes.get(id);
    const after: Mine | undefined = (() => {
      const note = mine.note.trim().slice(0, NOTE_MAX);
      return note || mine.viewingAt ? { note, viewingAt: mine.viewingAt } : undefined;
    })();
    const put = (m: Mine | undefined) => setNotes(s => { const n = new Map(s); if (m) n.set(id, m); else n.delete(id); return n; });
    put(after);
    const row = client.from('listing_notes');
    const { error } = !after
      ? await row.delete().eq('user_id', user.id).eq('listing_id', id)
      : await row.upsert({ user_id: user.id, listing_id: id, note: after.note, viewing_at: after.viewingAt, updated_at: new Date().toISOString() });
    if (error) put(before);
  }, [client, user, notes]);

  return { notes, save };
}
