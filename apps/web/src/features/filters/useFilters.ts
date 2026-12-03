import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_FILTERS, SLIDERS, SOURCES, type PageFilters } from '@lk/shared';

const KEY = 'lgh-filters';
const NUM = ['min', 'rent', 'kpm', 'm2', 'm2Max', 'rooms', 'roomsMax', 'age'] as const;
const RANGE: Record<(typeof NUM)[number], { min: number; max: number }> = {
  min: SLIDERS.min, rent: SLIDERS.rent, kpm: SLIDERS.kpm, m2: SLIDERS.m2, m2Max: SLIDERS.m2, rooms: SLIDERS.rooms, roomsMax: SLIDERS.rooms, age: SLIDERS.age,
};
type NumKey = (typeof NUM)[number];
const clamp = (v: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, v));

function read(): PageFilters {
  let remembered: Partial<PageFilters> = {};
  try { remembered = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<PageFilters>; } catch { /* private mode */ }
  const q = new URLSearchParams(location.search);
  const pick = (name: NumKey): number => {
    const v = Number(q.get(name) ?? remembered[name]);
    return Number.isFinite(v) && (q.has(name) || remembered[name] !== undefined) ? clamp(v, RANGE[name]) : DEFAULT_FILTERS[name];
  };
  return { min: pick('min'), rent: pick('rent'), kpm: pick('kpm'), m2: pick('m2'), m2Max: pick('m2Max'), rooms: pick('rooms'), roomsMax: pick('roomsMax'), age: pick('age'), onlyNew: q.get('new') === '1',
    hideSorted: q.has('dolj') ? q.get('dolj') === '1' : remembered.hideSorted === true,
    off: (q.has('bort') ? q.get('bort')!.split(',') : Array.isArray(remembered.off) ? remembered.off : []).filter(s => (SOURCES as readonly string[]).includes(s)) };
}

/**
 * The filter state. The URL query is the shareable truth (?min=25&rent=15000&kpm=400&m2=30&m2Max=50&rooms=2&roomsMax=3&new=1&dolj=1&bort=facebook, only what differs from the
 * defaults); the sliders, the sites turned off and "Dölj sållade" are also remembered in the browser. "Bara nya" is never remembered.
 */
export function useFilters(): [PageFilters, (change: Partial<PageFilters>) => void] {
  const [filters, setFilters] = useState(read);
  // written once the sliders rest: a drag fires dozens of changes, and Safari throws after 100 replaceState calls in 30 s
  useEffect(() => {
    const t = setTimeout(() => {
      const q = new URLSearchParams();
      for (const k of NUM) if (filters[k] !== DEFAULT_FILTERS[k]) q.set(k, String(filters[k]));
      if (filters.onlyNew) q.set('new', '1');
      if (filters.hideSorted) q.set('dolj', '1');
      if (filters.off.length) q.set('bort', filters.off.join(','));
      // only the query changes: the path is the page (/karta)
      history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${location.hash}`);
      try { localStorage.setItem(KEY, JSON.stringify({ ...Object.fromEntries(NUM.map(k => [k, filters[k]])), hideSorted: filters.hideSorted, off: filters.off })); } catch { /* private mode */ }
    }, 300);
    return () => clearTimeout(t);
  }, [filters]);
  return [filters, useCallback((change: Partial<PageFilters>) => setFilters(old => ({ ...old, ...change })), [])];
}
