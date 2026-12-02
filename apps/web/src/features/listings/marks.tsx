import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { NOTE_MAX, type Mine } from './useNotes.ts';
import { addToCalendar, fromLocalInput, toLocalInput, viewingLabel } from './viewing.ts';
import type { Listing, MarkKind } from './Listing.ts';
import styles from './Details.module.css';

/** The map page's marks (Plus), for the card and the popup without passing props through the list. */
export const MarksContext = createContext<{
  canMark: boolean; set: (id: number, kind: MarkKind) => void; saveNote: (id: number, mine: Mine) => void;
}>({ canMark: false, set: () => {}, saveNote: () => {} });

const PENCIL = 'M13.5 4.5l2 2L7 15H5v-2l8.5-8.5Z';

const POP_WIDTH = 280;

/**
 * A small box under what was tapped, for writing the note in free text. It sits in the top layer (native popover),
 * so no list or map clips it, and closes on a tap outside or Escape. Closing saves; empty text removes the note.
 * Opening it moves nothing: no scroll on focus, and 16 px text so iOS does not zoom in.
 */
function NotePopover({ l, anchor, onClose }: { l: Listing; anchor: HTMLElement; onClose: () => void }) {
  const { saveNote } = useContext(MarksContext);
  const box = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(l.note ?? '');
  const [when, setWhen] = useState(toLocalInput(l.viewingAt));
  const latest = useRef({ text, when, l, saveNote, onClose });
  latest.current = { text, when, l, saveNote, onClose };

  // once, when it opens: place it, show it, and save on close (later renders only change the text)
  useEffect(() => {
    const el = box.current!;
    const r = anchor.getBoundingClientRect();
    // in page coordinates (absolute in the top layer), so it stays with the chip if the keyboard scrolls the page
    el.style.top = `${r.bottom + 6 + scrollY}px`;
    el.style.left = `${Math.max(8, Math.min(r.left, innerWidth - POP_WIDTH - 8)) + scrollX}px`;
    const closed = (e: Event) => {
      if ((e as ToggleEvent).newState !== 'closed') return;
      const { text: t, when: w, l: now, saveNote: save, onClose: close } = latest.current;
      const at = fromLocalInput(w);
      if (t.trim() !== (now.note ?? '') || at !== now.viewingAt) save(now.id, { note: t, viewingAt: at });
      close();
    };
    el.addEventListener('toggle', closed);
    el.showPopover();
    el.querySelector('textarea')?.focus({ preventScroll: true });
    return () => el.removeEventListener('toggle', closed);
  }, [anchor]);

  return (
    <div ref={box} popover="auto" className={styles.notePop} aria-label="Anteckning">
      <textarea className={styles.noteText} rows={3} maxLength={NOTE_MAX} value={text} aria-label="Anteckning, bara du ser den"
        placeholder="Ringde i dag, ta med intyg …" onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) box.current?.hidePopover(); }} />
      <label className={styles.noteWhen}>
        <span>Visning</span>
        <input type="datetime-local" className={styles.noteText} value={when} onChange={e => setWhen(e.target.value)} />
      </label>
      <div className={styles.noteActions}>
        {/* small chips like the ones that opened the box, not full-size buttons */}
        {when && <button type="button" className={`${styles.source} ${styles.mark}`} onClick={() => addToCalendar(l, fromLocalInput(when)!)}>Lägg i kalendern</button>}
        {(l.note || l.viewingAt) && <button type="button" className={`${styles.source} ${styles.mark}`} onClick={() => { latest.current.text = ''; latest.current.when = ''; box.current?.hidePopover(); }}>Ta bort</button>}
        <button type="button" className={`${styles.source} ${styles.mark}`} onClick={() => box.current?.hidePopover()}>Spara</button>
      </div>
    </div>
  );
}

/** Opens the note box under the element that was tapped. */
function useNoteBox(l: Listing) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const box = anchor && <NotePopover l={l} anchor={anchor} onClose={() => setAnchor(null)} />;
  // the tap is the box's alone: it does not also select the card it sits in
  return { open: (e: { currentTarget: HTMLElement; stopPropagation: () => void }) => { e.stopPropagation(); setAnchor(e.currentTarget); }, box };
}

/** "Anteckning" (Plus): opens the note box. Shown to everyone, unavailable without Plus. */
export function NoteChip({ l }: { l: Listing }) {
  const { canMark } = useContext(MarksContext);
  const { open, box } = useNoteBox(l);
  return (
    <>
      <button type="button" className={`${styles.source} ${styles.mark}`} title={canMark ? undefined : 'Ingår i Plus'}
        aria-pressed={!!(l.note || l.viewingAt)} disabled={!canMark} onClick={open}>
        <svg className={styles.markIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={PENCIL} />
        </svg>
        Anteckning
      </button>
      {box}
    </>
  );
}

/** The user's viewing and note under line 3; tapping them opens the note box. */
export function NoteLine({ l }: { l: Listing }) {
  const { open, box } = useNoteBox(l);
  if (!l.note && !l.viewingAt) return null;
  return (
    <>
      <button type="button" className={styles.note} onClick={open}>
        {l.viewingAt && <strong className={styles.noteViewing}>Visning {viewingLabel(l.viewingAt)}</strong>}
        {l.note}
      </button>
      {box}
    </>
  );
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
