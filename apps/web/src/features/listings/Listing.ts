/** One listing as the page needs it: the database row plus the rules of DESIGN.md that depend only on the row. */
import { contractOk, isBelowMarket, omrade, pinRadius, SOURCE_NAMES, tags, type Database, type Source } from '@lk/shared';

/** Sålla: handled, not of interest (grey). Sökt: applied for (blue). Visning: a viewing booked (pink). */
export type MarkKind = 'sallad' | 'sokt' | 'visning';

export type ListingRow = Database['public']['Views']['listings_karlaplan']['Row'];

export class Listing {
  readonly id: number;
  readonly placeId: number;
  readonly url: string | null;
  readonly sourceName: string;
  /** the site it came from and the other sites it is also on, for the Källor filter */
  readonly sources: readonly string[];
  /** adress: the street, else the area, else ? */
  readonly street: string;
  readonly area: string;
  readonly rent: number | null;
  readonly m2: number | null;
  readonly rooms: number | null;
  readonly kpm: number | null;
  readonly start: string | null;
  readonly end: string | null;
  readonly firstSeen: string | null;
  readonly lat: number;
  readonly lon: number;
  readonly latlng: [number, number];
  readonly tags: string[];
  readonly warn: boolean;
  /** restid in minutes, from the travel matrix (DESIGN.md §6); Infinity when unknown or unreachable */
  readonly t: number;
  /** restid is approximate, shown as ~N min: the position is an area's centre (Facebook), or it is measured to an own pin */
  readonly approx: boolean;
  readonly radius: number;
  readonly isNew: boolean;
  /** whole days since first seen (0 = today), for the Ålder filter */
  readonly ageDays: number | null;
  readonly contractOk: boolean;
  /** the user's mark (Plus): `sallad` grey, `sokt` blue, on the map and in the list */
  readonly mark: MarkKind | null = null;
  /** with mark `visning`: when, ISO time */
  readonly viewingAt: string | null = null;
  /** the user's own note (Plus), shown under line 3 */
  readonly note: string | null = null;

  constructor(row: ListingRow, today: string) {
    this.id = row.id!;
    this.placeId = row.place_id;
    this.url = row.url;
    this.sourceName = SOURCE_NAMES[row.source as Source] ?? row.source ?? '?';
    this.sources = [row.source, ...(row.also_on ?? [])];
    this.street = row.street ?? row.area ?? '?';
    this.area = omrade(row.area, this.street);
    this.rent = row.rent;
    this.m2 = row.m2 === null ? null : Number(row.m2);
    this.rooms = row.rooms === null ? null : Number(row.rooms);
    this.kpm = row.kpm;
    this.start = row.start_date;
    this.end = row.end_date;
    this.firstSeen = row.first_seen;
    this.lat = Number(row.lat);
    this.lon = Number(row.lon);
    this.latlng = [this.lat, this.lon];
    this.tags = tags({ firstHand: row.first_hand, student: row.student, furnished: row.furnished, flags: row.flags ?? [], notes: row.notes ?? [], alsoOn: row.also_on ?? [] });
    this.warn = isBelowMarket(row.flags ?? []);

    this.t = row.minutes ?? Number.POSITIVE_INFINITY;
    this.approx = row.exact === false;

    this.radius = pinRadius(this.m2);
    this.isNew = row.first_seen === today;
    this.ageDays = row.first_seen ? Math.round((Date.parse(today) - Date.parse(row.first_seen)) / 864e5) : null;
    this.contractOk = contractOk(this.start, this.end, today);
  }

  /** The same listing measured to the user's own pin (CORE.md, paid): restid from the pin's matrix cell. */
  toOwnPin(minutes: number | null): Listing {
    return Object.assign(Object.create(Listing.prototype) as Listing, this, { t: minutes ?? Number.POSITIVE_INFINITY, approx: true });
  }

  /** The same listing with the user's mark and note, or none (Plus). */
  withMine(mark: MarkKind | null, viewingAt: string | null, note: string | null): Listing {
    return mark === this.mark && viewingAt === this.viewingAt && note === this.note ? this
      : Object.assign(Object.create(Listing.prototype) as Listing, this, { mark, viewingAt, note });
  }

}
