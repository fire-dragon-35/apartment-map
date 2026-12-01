// Plain TypeScript with relative imports only: vite.config.ts imports it to compute the numbers at build time.
import { AREAS, areaOf } from '../../../../../packages/shared/src/domain/areas.ts';

/** The columns of `listings_karlaplan` the area pages need. */
export const STATS_COLUMNS = 'source,url,street,rent,m2,rooms,kpm,first_hand,first_seen,lat,lon,minutes';
export interface StatsRow {
  source: string; url: string; street: string | null; rent: number | null; m2: number | null; rooms: number | null;
  kpm: number | null; first_hand: boolean | null; first_seen: string | null; lat: number | null; lon: number | null; minutes: number | null;
}

export interface AreaListing { street: string | null; rooms: number | null; m2: number | null; rent: number | null; url: string; source: string }
export interface AreaStats {
  count: number; sources: number; medianRent: number | null; medianKpm: number | null; medianMinutes: number | null;
  /** share of listings marked first hand, 0 to 1, among those where the site says */
  firstHand: number | null; latest: AreaListing[];
}
/** What the build computes and every area page embeds, so the page shows the numbers it was indexed with. */
export interface AreaData { updated: string; areas: Record<string, AreaStats> }

const LATEST = 8;

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return Math.round(s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2);
}
const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null && x > 0);

export function areaStats(rows: StatsRow[], updated: string): AreaData {
  const by = new Map<string, StatsRow[]>(AREAS.map(a => [a.slug, []]));
  for (const r of rows) {
    if (r.lat === null || r.lon === null) continue;
    const area = areaOf({ lat: r.lat, lon: r.lon });
    if (area) by.get(area.slug)!.push(r);
  }
  const areas: Record<string, AreaStats> = {};
  for (const [slug, rs] of by) {
    const known = rs.filter(r => r.first_hand !== null);
    areas[slug] = {
      count: rs.length,
      sources: new Set(rs.map(r => r.source)).size,
      medianRent: median(nums(rs.map(r => r.rent))),
      medianKpm: median(nums(rs.map(r => r.kpm))),
      medianMinutes: median(nums(rs.map(r => r.minutes))),
      firstHand: known.length ? known.filter(r => r.first_hand).length / known.length : null,
      latest: [...rs].sort((a, b) => (b.first_seen ?? '').localeCompare(a.first_seen ?? '')).slice(0, LATEST)
        .map(r => ({ street: r.street, rooms: r.rooms, m2: r.m2, rent: r.rent, url: r.url, source: r.source })),
    };
  }
  return { updated, areas };
}

/** The data on this page: set by the build before rendering, read from the page's JSON in the browser. */
export function areaData(): AreaData | null {
  const g = globalThis as { __LK_AREAS__?: AreaData | null };
  if (g.__LK_AREAS__ === undefined) {
    const el = typeof document === 'undefined' ? null : document.getElementById('lk-areas');
    g.__LK_AREAS__ = el?.textContent ? (JSON.parse(el.textContent) as AreaData) : null;
  }
  return g.__LK_AREAS__;
}
