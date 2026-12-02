import { createContext, useContext } from 'react';
import type { Listing, MarkKind } from './Listing.ts';
import styles from './Details.module.css';

/** The map page's marks (Plus), for the card and the popup without passing props through the list. */
export const MarksContext = createContext<{ canMark: boolean; set: (id: number, kind: MarkKind) => void; editNote: (l: Listing) => void }>(
  { canMark: false, set: () => {}, editNote: () => {} });

const PENCIL = 'M13.5 4.5l2 2L7 15H5v-2l8.5-8.5Z';

/** "Anteckning" (Plus): opens the note dialog. Shown to everyone, unavailable without Plus. */
export function NoteChip({ l }: { l: Listing }) {
  const { canMark, editNote } = useContext(MarksContext);
  return (
    <button type="button" className={`${styles.source} ${styles.mark}`} title={canMark ? undefined : 'Ingår i Plus'}
      aria-pressed={!!l.note} disabled={!canMark} onClick={() => editNote(l)}>
      <svg className={styles.markIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={PENCIL} />
      </svg>
      Anteckning
    </button>
  );
}

/** The user's note under line 3; tapping it edits it. */
export function NoteLine({ l }: { l: Listing }) {
  const { editNote } = useContext(MarksContext);
  if (!l.note) return null;
  return <button type="button" className={styles.note} onClick={() => editNote(l)}>{l.note}</button>;
}

const LABEL: Record<MarkKind, [off: string, on: string]> = { sallad: ['Sålla', 'Sållad'], sokt: ['Sökt', 'Sökt'] };
/** Sökt: a paper plane (an application sent). Sålla: a crossed-out eye (not for me). The same icon on and off; the
 *  colour and the label say which. */
const ICON: Record<MarkKind, string> = {
  sokt: 'M16.5 3.5 3.5 9l5.5 2 2 5.5 5.5-13ZM9 11l3.5-3.5',
  sallad: 'M3.5 10s2.5-5 6.5-5 6.5 5 6.5 5-2.5 5-6.5 5-6.5-5-6.5-5ZM10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 4l12 12',
};

/**
 * One toggle chip: "Sökt" makes the listing blue, "Sålla" greys it; a listing has at most one. Shown to everyone,
 * unavailable without Plus.
 */
export function MarkBox({ l, kind }: { l: Listing; kind: MarkKind }) {
  const { canMark, set } = useContext(MarksContext);
  const on = l.mark === kind;
  return (
    <button type="button" className={`${styles.source} ${styles.mark}`} data-kind={kind} title={canMark ? undefined : 'Ingår i Plus'}
      aria-pressed={on} disabled={!canMark} onClick={() => set(l.id, kind)}>
      <svg className={styles.markIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICON[kind]} />
      </svg>
      {LABEL[kind][on ? 1 : 0]}
    </button>
  );
}
