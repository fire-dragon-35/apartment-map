import type { ReactNode } from 'react';
import { Stack } from '@frame/core';
import { Button, Checkbox, Text, Heading } from '@frame/ui';
import { DEFAULT_FILTERS, fmt, SEP, SLIDERS, SOURCE_NAMES, SOURCES, type PageFilters } from '@lk/shared';
import { RangeSlider } from './RangeSlider.tsx';
import { ToolMenu } from './ToolMenu.tsx';
import styles from './Header.module.css';

interface Props {
  filters: PageFilters;
  onFilters: (change: Partial<PageFilters>) => void;
  shown: number;
  newCount: number;
  loaded: boolean;
  error: Error | null;
  /** Plus: "Dölj sållade" can be used */
  canHide: boolean;
  /** the rest of the toolbar, beside Filter */
  children: ReactNode;
}

const isDefault = (f: PageFilters) => (Object.keys(DEFAULT_FILTERS) as (keyof PageFilters)[]).every(k => k === 'off' ? !f.off.length : f[k] === DEFAULT_FILTERS[k]);

/** DESIGN.md §4.1: title, meta line and the toolbar: Filter, then Centrum and Bevaka (the pin bar). */
export function Header({ filters, onFilters, shown, newCount, loaded, error, canHide, children }: Props) {
  return (
    <Stack gap={2}>
      <Heading level={3} as="h1">Lägenheter i Stockholm</Heading>
      <Text as="p" size="xs" tone="muted">
        {error ? 'Kunde inte ladda' : loaded && <>{fmt.traffar(shown)}{SEP}<span id="nya">{fmt.nya(newCount)}</span>{(summary => summary && <>{SEP}{summary}</>)(fmt.filterSummary(filters))}</>}
      </Text>
      <div className={styles.toolbar}>
        <ToolMenu icon="filter" label="Filter" active={!isDefault(filters)}>{() => (
          <div className={styles.filters}>
            <RangeSlider single idLow="f-min-lo" idHigh="f-min" label="Max restid" {...SLIDERS.min} low={SLIDERS.min.min} high={filters.min}
              format={(_, hi) => fmt.upTo(hi, SLIDERS.min.max, 'min')} onChange={(_, min) => onFilters({ min })} />
            <RangeSlider single idLow="f-rent-lo" idHigh="f-rent" label="Max hyra" {...SLIDERS.rent} low={SLIDERS.rent.min} high={filters.rent}
              format={(_, hi) => fmt.upTo(hi, SLIDERS.rent.max, 'kr', fmt.kilo)} onChange={(_, rent) => onFilters({ rent })} />
            <RangeSlider single idLow="f-kpm-lo" idHigh="f-kpm" label="Max kr/m²" {...SLIDERS.kpm} low={SLIDERS.kpm.min} high={filters.kpm}
              format={(_, hi) => fmt.upTo(hi, SLIDERS.kpm.max, 'kr/m²')} onChange={(_, kpm) => onFilters({ kpm })} />
            <RangeSlider idLow="f-m2" idHigh="f-m2max" label="Storlek" {...SLIDERS.m2} low={filters.m2} high={filters.m2Max}
              format={(lo, hi) => fmt.range(lo, hi, SLIDERS.m2.max, 'm²')} onChange={(m2, m2Max) => onFilters({ m2, m2Max })} />
            <RangeSlider idLow="f-rooms" idHigh="f-roomsmax" label="Antal rum" {...SLIDERS.rooms} low={filters.rooms} high={filters.roomsMax}
              format={(lo, hi) => fmt.range(lo, hi, SLIDERS.rooms.max, 'rum', fmt.rooms)} onChange={(rooms, roomsMax) => onFilters({ rooms, roomsMax })} />
            <Stack gap={2}>
              <Text size="sm" tone="secondary">Källor</Text>
              <Stack direction="row" gap={3} wrap>
                {SOURCES.map(s => (
                  <Checkbox key={s} id={`f-src-${s}`} label={SOURCE_NAMES[s]} checked={!filters.off.includes(s)}
                    onChange={e => onFilters({ off: e.target.checked ? filters.off.filter(x => x !== s) : [...filters.off, s] })} />
                ))}
              </Stack>
            </Stack>
            <div className={styles.footer}>
              <div className={styles.checks}>
                <Checkbox id="f-new" label="Bara nya" checked={filters.onlyNew} onChange={e => onFilters({ onlyNew: e.target.checked })} />
                <Checkbox id="f-hide" label="Dölj sållade" title={canHide ? undefined : 'Ingår i Plus'} disabled={!canHide}
                  checked={canHide && filters.hideSorted} onChange={e => onFilters({ hideSorted: e.target.checked })} />
              </div>
              <Button type="button" variant="secondary" disabled={isDefault(filters)} onClick={() => onFilters(DEFAULT_FILTERS)}>Återställ</Button>
            </div>
          </div>
        )}</ToolMenu>
        {children}
      </div>
    </Stack>
  );
}
