import { useCallback, useEffect, useState } from 'react';
import { useAuth, useSubscription, useSupabase } from '@frame/supabase';
import type { MarkKind } from './Listing.ts';

/** One mark as stored: its kind and when it was set. */
export interface Mark { kind: MarkKind; at: string }

/**
 * Plus: the user's marks, table `listing_marks`, one per listing: `sallad` (handled) or `sokt` (applied for). Setting
 * the kind a listing already has removes the mark; another kind replaces it. A change shows at once and is undone if
 * the database refuses it. Without Plus there are none and nothing can be set.
 */
export function useMarks() {
  const client = useSupabase();
  const { user } = useAuth();
  const { active } = useSubscription();
  const [marks, setMarks] = useState<ReadonlyMap<number, Mark>>(new Map());

  useEffect(() => {
    if (!user || !active) { setMarks(new Map()); return; }
    void client.from('listing_marks').select('listing_id,kind,created_at').eq('user_id', user.id)
      .then(({ data }) => setMarks(new Map((data ?? []).map(r => [r.listing_id, { kind: r.kind as MarkKind, at: r.created_at }]))));
  }, [client, user, active]);

  const set = useCallback(async (id: number, kind: MarkKind) => {
    if (!user) return;
    const before = marks.get(id);
    const after = before?.kind === kind ? undefined : { kind, at: new Date().toISOString() };
    const put = (m: Mark | undefined) => setMarks(s => { const n = new Map(s); if (m) n.set(id, m); else n.delete(id); return n; });
    put(after);
    // insert, update the kind, or delete: no upsert, which would need the right to update every column
    const row = client.from('listing_marks');
    const { error } = !after
      ? await row.delete().eq('user_id', user.id).eq('listing_id', id)
      : before
        ? await row.update({ kind, created_at: after.at }).eq('user_id', user.id).eq('listing_id', id)
        : await row.insert({ user_id: user.id, listing_id: id, kind, created_at: after.at });
    if (error) put(before);
  }, [client, user, marks]);

  return { marks, canMark: !!user && active, set };
}
