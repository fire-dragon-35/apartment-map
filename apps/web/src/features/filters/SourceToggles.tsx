import { SOURCE_NAMES, SOURCES } from '@lk/shared';
import styles from './SourceToggles.module.css';

/** The Källor filter: one pill per site in its own colour, pressed when on. */
export function SourceToggles({ off, onChange }: { off: readonly string[]; onChange: (off: string[]) => void }) {
  return (
    <div className={styles.row} role="group" aria-label="Källor">
      {SOURCES.map(s => {
        const on = !off.includes(s);
        return (
          <button key={s} type="button" className={styles.src} data-source={s} aria-pressed={on}
            onClick={() => onChange(on ? [...off, s] : off.filter(x => x !== s))}>
            <span className={styles.mark} aria-hidden="true">{SOURCE_NAMES[s][0]}</span>
            {SOURCE_NAMES[s]}
          </button>
        );
      })}
    </div>
  );
}
