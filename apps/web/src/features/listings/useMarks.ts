import { useCallback, useEffect, useState } from 'react';
import { useAuth, useSubscription, useSupabase } from '@frame/supabase';
import type { MarkKind } from './Listing.ts';

/** One mark as stored: its kind, when it was set, and for `visning` the viewing's time. */
export interface Mark { kind: MarkKind; at: string; viewingAt: string | null }

/**
 * Plus: the user's marks, table `listing_marks`, one per listing: `sokt` (applied for), `sallad` (handled) or
 * `visning` (a viewing booked, with its time). Setting the kind a listing already has removes the mark, except
 * `visning` with a time, which changes the time; another kind replaces it. A change shows at once and is undone if
 * the database refuses it. Without Plus there are none and nothing can be set.
 */
export function useMarks() {
  const client = useSupabase();
  const { user } = useAuth();
  const { active } = useSubscription();
  const [marks, setMarks] = useState<ReadonlyMap<number, Mark>>(new Map());

  useEffect(() => {
    if (!user || !active) { setMarks(new Map()); return; }
    void client.from('listing_marks').select('listing_id,kind,created_at,viewing_at').eq('user_id', user.id)
      .then(({ data }) => setMarks(new Map((data ?? []).map(r => [r.listing_id, { kind: r.kind as MarkKind, at: r.created_at, viewingAt: r.viewing_at }]))));
  }, [client, user, active]);

  /** `viewingAt` only with `visning`: a time sets or moves the viewing, null removes the mark. */
  const set = useCallback(async (id: number, kind: MarkKind, viewingAt: string | null = null) => {
    if (!user) return;
    const before = marks.get(id);
    const off = kind === 'visning' ? !viewingAt : before?.kind === kind;
    const after: Mark | undefined = off ? undefined : { kind, at: new Date().toISOString(), viewingAt: kind === 'visning' ? viewingAt : null };
    const put = (m: Mark | undefined) => setMarks(s => { const n = new Map(s); if (m) n.set(id, m); else n.delete(id); return n; });
    put(after);
    // insert, update or delete: no upsert, which would need the right to update every column
    const row = client.from('listing_marks');
    const { error } = !after
      ? await row.delete().eq('user_id', user.id).eq('listing_id', id)
      : before
        ? await row.update({ kind, created_at: after.at, viewing_at: after.viewingAt }).eq('user_id', user.id).eq('listing_id', id)
        : await row.insert({ user_id: user.id, listing_id: id, kind, created_at: after.at, viewing_at: after.viewingAt });
    if (error) put(before);
  }, [client, user, marks]);

  return { marks, canMark: !!user && active, set };
}
