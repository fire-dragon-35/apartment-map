import { useEffect, useState } from 'react';
import { rest } from '../../app/api.ts';
import type { SourceStatus } from './status.ts';

const fetchStatus = () => rest<SourceStatus[]>('source_status?select=*&order=source');

/** Started by the first page that shows the table (Om tjänsten), then shared; never at import, which the build render does too. One retry. */
let request: Promise<SourceStatus[]> | undefined;

/** The latest scrape of every source (view `source_status`). */
export function useSources() {
  const [rows, setRows] = useState<SourceStatus[] | null>(null);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => { (request ??= fetchStatus().catch(fetchStatus)).then(setRows, (e: unknown) => setError(e instanceof Error ? e : new Error(String(e)))); }, []);
  return { rows, error };
}
