import { createContext, useContext, useState } from 'react';
import { Input } from '@frame/ui';
import { NOTE_MAX } from './useNotes.ts';
import type { Listing, MarkKind } from './Listing.ts';
import styles from './Details.module.css';

/** The map page's marks (Plus), for the card and the popup without passing props through the list. */
export const MarksContext = createContext<{
  canMark: boolean; set: (id: number, kind: MarkKind) => void;
  /** the listing whose note is open for writing, at most one */
  editing: number | null; editNote: (id: number | null) => void; saveNote: (id: number, text: string) => void;
}>({ canMark: false, set: () => {}, editing: null, editNote: () => {}, saveNote: () => {} });

const PENCIL = 'M13.5 4.5l2 2L7 15H5v-2l8.5-8.5Z';

/** "Anteckning" (Plus): opens the note line under the listing for writing. Shown to everyone, unavailable without Plus. */
export function NoteChip({ l }: { l: Listing }) {
  const { canMark, editing, editNote } = useContext(MarksContext);
  return (
    <button type="button" className={`${styles.source} ${styles.mark}`} title={canMark ? undefined : 'Ingår i Plus'}
      aria-pressed={!!l.note} aria-expanded={editing === l.id} disabled={!canMark} onClick={() => editNote(editing === l.id ? null : l.id)}>
      <svg className={styles.markIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={PENCIL} />
      </svg>
      Anteckning
    </button>
  );
}

/** Written in place under line 3: Enter or leaving the field saves, Escape cancels, empty text removes the note. */
function NoteField({ l }: { l: Listing }) {
  const { editNote, saveNote } = useContext(MarksContext);
  const [text, setText] = useState(l.note ?? '');
  const done = (save: boolean) => { if (save && text.trim() !== (l.note ?? '')) saveNote(l.id, text); editNote(null); };
  return (
    <div className={styles.noteField}>
      {/* eslint-disable-next-line jsx-a11y/no-autofocus -- opened by the user's own tap on Anteckning */}
      <Input aria-label="Anteckning, bara du ser den" value={text} maxLength={NOTE_MAX} autoFocus placeholder="Visning lör 14, ringde i dag …"
        onChange={e => setText(e.target.value)} onBlur={() => done(true)}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { e.preventDefault(); done(false); } }} />
    </div>
  );
}

/** The user's note under line 3 (tap to change it), or the field while writing. */
export function NoteLine({ l }: { l: Listing }) {
  const { editing, editNote } = useContext(MarksContext);
  if (editing === l.id) return <NoteField l={l} />;
  if (!l.note) return null;
  return <button type="button" className={styles.note} onClick={() => editNote(l.id)}>{l.note}</button>;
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
