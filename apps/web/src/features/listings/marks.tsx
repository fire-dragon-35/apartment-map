import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { NOTE_MAX } from './useNotes.ts';
import { addToCalendar, fromLocalInput, toLocalInput, viewingLabel } from './viewing.ts';
import type { Listing, MarkKind } from './Listing.ts';
import styles from './Details.module.css';

/** The map page's marks and notes (Plus), for the card and the popup without passing props through the list. */
export const MarksContext = createContext<{
  canMark: boolean;
  set: (id: number, kind: MarkKind, viewingAt?: string | null) => void;
  saveNote: (id: number, text: string) => void;
}>({ canMark: false, set: () => {}, saveNote: () => {} });

const POP_WIDTH = 280;
const chip = `${styles.source} ${styles.mark}`;

/**
 * A small glass box under what was tapped. It sits in the top layer (native popover), so no list or map clips it,
 * and closes on a tap outside or Escape, which calls `onClosed` (the box saves there). Opening it moves nothing: it
 * is placed in page coordinates and its field takes focus without scrolling.
 */
function PopBox({ anchor, label, onClosed, children }: { anchor: HTMLElement; label: string; onClosed: () => void; children: (close: () => void) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const closed = useRef(onClosed);
  closed.current = onClosed;

  // once, when it opens: place it, show it, report the close
  useEffect(() => {
    const el = box.current!;
    const r = anchor.getBoundingClientRect();
    el.style.top = `${r.bottom + 6 + scrollY}px`;
    el.style.left = `${Math.max(8, Math.min(r.left, innerWidth - POP_WIDTH - 8)) + scrollX}px`;
    const toggle = (e: Event) => { if ((e as ToggleEvent).newState === 'closed') closed.current(); };
    el.addEventListener('toggle', toggle);
    el.showPopover();
    el.querySelector<HTMLElement>('textarea, input')?.focus({ preventScroll: true });
    return () => el.removeEventListener('toggle', toggle);
  }, [anchor]);

  return <div ref={box} popover="auto" className={styles.notePop} aria-label={label}>{children(() => box.current?.hidePopover())}</div>;
}

/** Opens a box under the element that was tapped; the tap is the box's alone (it does not select the card). */
function useAnchor() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return { anchor, open: (e: { currentTarget: HTMLElement; stopPropagation: () => void }) => { e.stopPropagation(); setAnchor(e.currentTarget); }, shut: () => setAnchor(null) };
}

/** The note: a notepad and nothing else. Closing saves; empty text removes it. 16 px text so iOS does not zoom. */
function NoteBox({ l, anchor, onDone }: { l: Listing; anchor: HTMLElement; onDone: () => void }) {
  const { saveNote } = useContext(MarksContext);
  const [text, setText] = useState(l.note ?? '');
  const latest = useRef(text);
  latest.current = text;
  return (
    <PopBox anchor={anchor} label="Anteckning" onClosed={() => { if (latest.current.trim() !== (l.note ?? '')) saveNote(l.id, latest.current); onDone(); }}>
      {close => (
        <textarea className={styles.noteText} rows={4} maxLength={NOTE_MAX} value={text} aria-label="Anteckning, bara du ser den"
          placeholder="Anteckning" onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) close(); }} />
      )}
    </PopBox>
  );
}

/** The viewing: when, and the way into the calendar. Closing saves the time; `Ta bort` removes the mark. */
function ViewingBox({ l, anchor, onDone }: { l: Listing; anchor: HTMLElement; onDone: () => void }) {
  const { set } = useContext(MarksContext);
  const [when, setWhen] = useState(toLocalInput(l.mark === 'visning' ? l.viewingAt : null));
  const latest = useRef(when);
  latest.current = when;
  const current = l.mark === 'visning' ? l.viewingAt : null;
  return (
    <PopBox anchor={anchor} label="Visning" onClosed={() => { const at = fromLocalInput(latest.current); if (at !== current) set(l.id, 'visning', at); onDone(); }}>
      {close => (
        <>
          <input type="datetime-local" className={styles.noteText} aria-label="Visningens tid" value={when} onChange={e => setWhen(e.target.value)} />
          <div className={styles.noteActions}>
            {when && <button type="button" className={chip} onClick={() => addToCalendar(l, fromLocalInput(when)!)}>Lägg i kalendern</button>}
            {current && <button type="button" className={chip} onClick={() => { latest.current = ''; close(); }}>Ta bort</button>}
            <button type="button" className={chip} onClick={close}>Spara</button>
          </div>
        </>
      )}
    </PopBox>
  );
}

const ICON: Record<MarkKind | 'note', string> = {
  sokt: 'M16.5 3.5 3.5 9l5.5 2 2 5.5 5.5-13ZM9 11l3.5-3.5',
  visning: 'M4 5.5h12v10H4ZM4 9h12M7.5 3.5v3M12.5 3.5v3',
  sallad: 'M3.5 10s2.5-5 6.5-5 6.5 5 6.5 5-2.5 5-6.5 5-6.5-5-6.5-5ZM10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 4l12 12',
  note: 'M13.5 4.5l2 2L7 15H5v-2l8.5-8.5Z',
};

function Chip({ icon, kind, on, disabled, onClick, children }: { icon: keyof typeof ICON; kind?: MarkKind; on: boolean; disabled: boolean; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; children: ReactNode }) {
  return (
    <button type="button" className={chip} data-kind={kind} title={disabled ? 'Ingår i Plus' : undefined} aria-pressed={on} disabled={disabled} onClick={onClick}>
      <svg className={styles.markIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICON[icon]} />
      </svg>
      {children}
    </button>
  );
}

/**
 * One mark chip. Sökt (blue) and Sålla (grey) toggle; Visning (pink) opens a box for the time and shows it once set.
 * A listing has at most one mark. Shown to everyone, unavailable without Plus.
 */
export function MarkBox({ l, kind }: { l: Listing; kind: MarkKind }) {
  const { canMark, set } = useContext(MarksContext);
  const { anchor, open, shut } = useAnchor();
  const on = l.mark === kind;
  if (kind !== 'visning') {
    return <Chip icon={kind} kind={kind} on={on} disabled={!canMark} onClick={() => set(l.id, kind)}>{kind === 'sokt' ? 'Sökt' : on ? 'Sållad' : 'Sålla'}</Chip>;
  }
  return (
    <>
      <Chip icon="visning" kind="visning" on={on} disabled={!canMark} onClick={open}>{on && l.viewingAt ? `Visning ${viewingLabel(l.viewingAt)}` : 'Visning'}</Chip>
      {anchor && <ViewingBox l={l} anchor={anchor} onDone={shut} />}
    </>
  );
}

/** "Anteckning" (Plus): opens the notepad. Shown to everyone, unavailable without Plus. */
export function NoteChip({ l }: { l: Listing }) {
  const { canMark } = useContext(MarksContext);
  const { anchor, open, shut } = useAnchor();
  return (
    <>
      <Chip icon="note" on={!!l.note} disabled={!canMark} onClick={open}>Anteckning</Chip>
      {anchor && <NoteBox l={l} anchor={anchor} onDone={shut} />}
    </>
  );
}

/** The user's note under line 3; tapping it opens the notepad. */
export function NoteLine({ l }: { l: Listing }) {
  const { anchor, open, shut } = useAnchor();
  if (!l.note) return null;
  return (
    <>
      <button type="button" className={styles.note} onClick={open}>{l.note}</button>
      {anchor && <NoteBox l={l} anchor={anchor} onDone={shut} />}
    </>
  );
}
