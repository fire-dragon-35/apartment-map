import { createContext, useContext } from 'react';
import type { Listing, MarkKind } from './Listing.ts';
import styles from './Details.module.css';

/** The map page's marks (Plus), for the card and the popup without passing props through the list. */
export const MarksContext = createContext<{ canMark: boolean; set: (id: number, kind: MarkKind) => void }>({ canMark: false, set: () => {} });

const LABEL: Record<MarkKind, [off: string, on: string]> = { sallad: ['Sålla', 'Sållad'], sokt: ['Sökt', 'Sökt'] };
const ICON_OFF: Record<MarkKind, string> = { sallad: 'M5 10h10', sokt: 'M10 4.5v11M4.5 10h11' };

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
        <path d={on ? 'm4.5 10.5 3.5 3.5 7.5-8' : ICON_OFF[kind]} />
      </svg>
      {LABEL[kind][on ? 1 : 0]}
    </button>
  );
}
