/**
 * Merge events from several sources (host prop, fetchEvents, ICS/CSV
 * sources, realtime rows) into one normalized list. Later sources win for
 * events that share an id; events without an id are kept as-is; null or
 * non-object entries are dropped.
 */
import { normalizeEvents } from 'works-calendar-engine';
import type { NormalizedEvent, WorksCalendarEvent } from '../types/events';

export function mergeEventSources(...sources: ReadonlyArray<ReadonlyArray<unknown>>): NormalizedEvent[] {
  const byId = new Map<string, WorksCalendarEvent>();
  const noId: WorksCalendarEvent[] = [];
  for (const source of sources) {
    for (const ev of source) {
      if (ev == null || typeof ev !== 'object') continue;
      const id = (ev as { id?: unknown }).id;
      if (id != null && String(id) !== '') byId.set(String(id), ev as WorksCalendarEvent);
      else noId.push(ev as WorksCalendarEvent);
    }
  }
  return normalizeEvents([...byId.values(), ...noId]) as NormalizedEvent[];
}
