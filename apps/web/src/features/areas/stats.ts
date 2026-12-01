// Plain TypeScript with relative imports only: vite.config.ts imports it to compute the numbers at build time.
import { AREAS, areaOf } from '../../../../../packages/shared/src/domain/areas.ts';

/** The columns of `listings_karlaplan` the area pages need. */
export const STATS_COLUMNS = 'source,url,street,rent,m2,rooms,kpm,first_hand,first_seen,lat,lon,minutes';
export interface StatsRow {
  source: string; url: string; street: string | null; rent: number | null; m2: number | null; rooms: number | null;
  kpm: number | null; first_hand: boolean | null; first_seen: string | null; lat: number | null; lon: number | null; minutes: number | null;
}

/** The columns of `listing_history`: every listing ever collected, removed ones too. */
export const HISTORY_COLUMNS = 'source,rent,kpm,first_seen,removed_at,lat,lon';
export interface HistoryRow { source: string; rent: number | null; kpm: number | null; first_seen: string; removed_at: string | null; lat: number | null; lon: number | null }

/** Since the first collected listing: how many, at what rent, and how long one stayed up before it was gone. */
export interface AreaHistory { count: number; medianRent: number | null; medianKpm: number | null; medianDays: number | null }

export interface AreaListing { street: string | null; rooms: number | null; m2: number | null; rent: number | null; url: string; source: string }
export interface AreaStats {
  count: number; sources: number; medianRent: number | null; medianKpm: number | null; medianMinutes: number | null;
  /** share of listings marked first hand, 0 to 1, among those where the site says */
  firstHand: number | null; latest: AreaListing[];
  history: AreaHistory | null;
}
/** What the build computes and every area page embeds, so the page shows the numbers it was indexed with. */
export interface AreaData { updated: string; /** the first day of the history, null without it */ since: string | null; areas: Record<string, AreaStats> }

const LATEST = 8;

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return Math.round(s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2);
}
const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null && x > 0);

/** Rows grouped by the area they lie in; rows outside every area are dropped. */
function byArea<T extends { lat: number | null; lon: number | null }>(rows: T[]): Map<string, T[]> {
  const by = new Map<string, T[]>(AREAS.map(a => [a.slug, []]));
  for (const r of rows) {
    if (r.lat === null || r.lon === null) continue;
    const area = areaOf({ lat: r.lat, lon: r.lon });
    if (area) by.get(area.slug)!.push(r);
  }
  return by;
}

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

function history(rs: HistoryRow[]): AreaHistory {
  return {
    count: rs.length,
    medianRent: median(nums(rs.map(r => r.rent))),
    medianKpm: median(nums(rs.map(r => r.kpm))),
    // only listings that are gone have a known time up; 0 days counts (gone the next morning)
    medianDays: median(rs.filter(r => r.removed_at).map(r => days(r.first_seen, r.removed_at!))),
  };
}

export function areaStats(rows: StatsRow[], updated: string, past: HistoryRow[] | null = null): AreaData {
  const by = byArea(rows);
  const pastBy = past ? byArea(past) : null;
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
      history: pastBy ? history(pastBy.get(slug)!) : null,
    };
  }
  const since = past?.reduce<string | null>((m, r) => (m === null || r.first_seen < m ? r.first_seen : m), null) ?? null;
  return { updated, since, areas };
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
