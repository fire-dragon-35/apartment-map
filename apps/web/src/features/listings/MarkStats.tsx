import { Stats } from '@frame/site';
import { Text } from '@frame/ui';
import { fmt } from '@lk/shared';
import { useMarks, type Mark } from './useMarks.ts';

const WEEK = 7 * 864e5;

/** What the user's marks add up to: applied for (a booked viewing counts: it was applied for first), in the last 7
 *  days, viewings booked (of those applied for), and handled. */
function count(marks: Iterable<Mark>, now: number) {
  const all = [...marks], sokt = all.filter(m => m.kind === 'sokt' || m.kind === 'visning');
  const first = Math.min(...sokt.map(m => Date.parse(m.at)));
  return {
    sokt: sokt.length,
    week: sokt.filter(m => now - Date.parse(m.at) < WEEK).length,
    since: sokt.length ? new Date(first).toISOString().slice(0, 10) : null,
    visning: all.filter(m => m.kind === 'visning').length,
    sallad: all.filter(m => m.kind === 'sallad').length,
  };
}

/** Konto (Plus): the user's own numbers from Sökt and Sålla on the map. */
export function MarkStats() {
  const { marks, canMark } = useMarks();
  if (!canMark) return null;
  if (!marks.size) return <Text as="p" size="sm" tone="muted" align="center">Markera annonser som Sökt, Visning eller Sålla på kartan, så räknas de här.</Text>;
  const c = count(marks.values(), Date.now());
  return (
    <Stats label="Din sökning" items={[
      { value: String(c.sokt), label: c.since ? `sökta sedan ${fmt.datum(c.since)}` : 'sökta' },
      { value: String(c.week), label: 'sökta senaste 7 dagarna' },
      { value: String(c.visning), label: 'av dem med visning' },
      { value: String(c.sallad), label: 'sållade' },
    ]} />
  );
}
