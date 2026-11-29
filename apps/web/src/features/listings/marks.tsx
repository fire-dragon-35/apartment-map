import { createContext, useContext } from 'react';
import type { Listing } from './Listing.ts';
import styles from './Details.module.css';

/** The map page's checked-off listings (Plus), for the card and the popup without passing props through the list. */
export const MarksContext = createContext<{ canMark: boolean; toggle: (id: number) => void }>({ canMark: false, toggle: () => {} });

/** "Sålla" (Plus): greys the listing on the map and in the list. Shown to everyone, unavailable without Plus. */
export function MarkBox({ l }: { l: Listing }) {
  const { canMark, toggle } = useContext(MarksContext);
  return (
    <button type="button" className={`${styles.source} ${styles.mark}`} title={canMark ? undefined : 'Ingår i Plus'}
      aria-pressed={l.done} disabled={!canMark} onClick={() => toggle(l.id)}>
      <svg className={styles.markIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={l.done ? 'm4.5 10.5 3.5 3.5 7.5-8' : 'M5 10h10'} />
      </svg>
      {l.done ? 'Sållad' : 'Sålla'}
    </button>
  );
}
