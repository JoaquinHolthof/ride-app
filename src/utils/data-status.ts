import type { StationsState } from '@/state/stations';
import type { StationData } from '@/api/citybikes';
import { CACHE_TTL_MS } from '@/state/stations';
import { Colors } from '@/constants/theme';
import { ageLabel } from './station-display';

export function dataStatus({ data, isFetching, error, now }: StationsState & { now: number }) {
  if (isFetching) return { kind: 'loading', label: data ? 'Updating…' : 'Loading…', color: Colors.statusNeutral };
  if (error) {
    const connection = /offline|unable to connect|connection/i.test(error);
    return { kind: connection ? 'offline' : 'error', label: (connection ? 'Connection issue' : 'Refresh failed') + (data ? ' · cached' : ''), color: Colors.warning };
  }
  if (!data) return { kind: 'loading', label: 'Waiting for data', color: Colors.statusNeutral };
  return dataFreshness(data, now);
}

/** Retained data has its own freshness even while a new request is pending. */
export function dataFreshness(data: StationData, now: number) {
  // Match ageLabel's tolerance; a future timestamp cannot prove freshness.
  const aheadOfClock = data.fetchedAt - now > 60_000
    || data.stations.some(s => s.timestamp && Date.parse(s.timestamp) - now > 60_000);
  if (aheadOfClock) return { kind: 'cached', label: 'Time ahead of device clock', color: Colors.statusNeutral };
  const staleSource = data.stations.some(s => s.timestamp && now - Date.parse(s.timestamp) > 5 * 60_000);
  const unknownSource = !data.stations.length || data.stations.some(s => !s.timestamp || !Number.isFinite(Date.parse(s.timestamp)));
  if (staleSource) return { kind: 'cached', label: 'Older source data', color: Colors.warning };
  if (now - data.fetchedAt >= CACHE_TTL_MS) return { kind: 'cached', label: 'Cached · ' + ageLabel(data.fetchedAt, now), color: Colors.warning };
  if (unknownSource) return { kind: 'cached', label: 'Source time unknown', color: Colors.statusNeutral };
  return { kind: 'fresh', label: 'Updated ' + ageLabel(data.fetchedAt, now), color: Colors.accent };
}
