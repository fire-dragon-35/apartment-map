import { useEffect, useRef, type ReactNode } from 'react';
import styles from './ToolMenu.module.css';

/** The icons of the map toolbar, 20 × 20, stroked. */
export const TOOL_ICONS = {
  filter: <><path d="M3 5.5h8M15 5.5h2M3 14.5h2M9 14.5h8" /><circle cx="13" cy="5.5" r="2" /><circle cx="7" cy="14.5" r="2" /></>,
  centrum: <><circle cx="10" cy="10" r="6.5" strokeDasharray="2.2 1.6" /><circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" /></>,
  bevaka: <path d="M6 8a4 4 0 0 1 8 0c0 4 1.5 5.5 1.5 5.5h-11S6 12 6 8ZM8.5 16a1.5 1.5 0 0 0 3 0" />,
};

/**
 * One tool of the map toolbar: a bordered toggle (icon, label, chevron) and a panel that floats under the whole
 * toolbar. Closes on a tap outside, Escape, or the `close` it hands its content. Filter, Centrum and Bevaka are all
 * this, so the toolbar is one row of equal parts.
 */
export function ToolMenu({ icon, label, active, children }: {
  icon: keyof typeof TOOL_ICONS; label: string;
  /** shows the toggle as set (accent border), e.g. when the filters are not the defaults */
  active?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      const d = details.current;
      if (d?.open && (e instanceof KeyboardEvent ? e.key === 'Escape' : !d.contains(e.target as Node))) d.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, []);
  return (
    <details className={styles.details} ref={details}>
      <summary className={styles.summary}>
        <span className={styles.toggle} data-active={active || undefined}>
          <svg className={styles.icon} viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {TOOL_ICONS[icon]}
          </svg>
          {label}
        </span>
      </summary>
      <div className={styles.panel}>{children(() => { if (details.current) details.current.open = false; })}</div>
    </details>
  );
}
