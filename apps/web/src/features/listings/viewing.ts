import type { Listing } from './Listing.ts';

/** "sön 6 dec. 14:00", in Stockholm time */
export function viewingLabel(iso: string): string {
  return new Date(iso).toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** ISO time to and from the value of an `<input type="datetime-local">`, in the browser's (the user's) time. */
export const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
};
export const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

const ics = (s: string) => s.replace(/[\\,;]/g, m => `\\${m}`).replace(/\n/g, '\\n');
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Downloads the viewing as a 30-minute calendar event with the listing's link, which phones offer to add. */
export function addToCalendar(l: Listing, iso: string) {
  const start = new Date(iso), place = l.street || l.area || 'Visning', url = l.url ?? '';
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EnkelLGH//SV', 'BEGIN:VEVENT',
    `UID:${l.id}-${start.getTime()}@enkellgh.se`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 30 * 6e4))}`,
    `SUMMARY:${ics(`Visning: ${place}`)}`, `LOCATION:${ics(place)}`, ...(url ? [`DESCRIPTION:${ics(url)}`, `URL:${url}`] : []),
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  a.download = 'visning.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
