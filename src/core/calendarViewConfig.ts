import {
  startOfMonth, endOfMonth, startOfDay,
  startOfWeek, endOfWeek, addDays,
} from 'date-fns';
import type { CalendarViewDefinition } from '../views/viewDefinition';
import type { NormalizedEvent } from '../types/events';

/** Minimal shape `opAnnouncement` reads off an engine operation. */
type AnnouncedOp = { type?: string; event?: { title?: string } };

export function opAnnouncement(op: AnnouncedOp): string {
  switch (op.type) {
    case 'create': return `Event "${op.event?.title ?? 'Untitled'}" created.`;
    case 'update': return 'Event updated.';
    case 'delete': return 'Event deleted.';
    case 'move':   return 'Event moved.';
    case 'resize': return 'Event resized.';
    case 'group-change': return 'Event reassigned.';
    default:       return 'Change applied.';
  }
}

export type ViewGroup = 'calendar' | 'operations';
/** View metadata the toolbar and view switcher read. */
export type ViewDef = Pick<CalendarViewDefinition, 'id' | 'label' | 'hint' | 'group' | 'ownsChrome' | 'alwaysOn' | 'swipeNavigation'>;

export const DEFAULT_SCHEDULE_INSTANTIATION_LIMITS = {
  previewMax: 200,
  createMax: 200,
};

let exportToCsvFn: ((events: NormalizedEvent[]) => void) | null = null;
export async function exportVisibleEvents(events: NormalizedEvent[]): Promise<void> {
  // The built-in toolbar export is CSV — dependency-free, so it never
  // drags `exceljs` into the core bundle. Hosts that want .xlsx import
  // `exportToExcel` from the optional `works-calendar/xlsx` subpath and
  // wire it to their own button.
  if (!exportToCsvFn) {
    ({ exportToCsv: exportToCsvFn } = await import('../export/csvExport.js'));
  }
  exportToCsvFn(events);
}

/** Compute the visible [start, end] range for a given view + date. */
export function viewRange(view: string, date: Date, weekStartDay: 0 | 1 | 2 | 3 | 4 | 5 | 6 = 0) {
  switch (view) {
    case 'week':
      return { start: startOfWeek(date, { weekStartsOn: weekStartDay }), end: endOfWeek(date, { weekStartsOn: weekStartDay }) };
    case 'day':
      return { start: date, end: addDays(date, 1) };
    case 'base':
      return { start: startOfDay(date), end: addDays(startOfDay(date), 90) };
    case 'month': {
      const monthStart = startOfMonth(date);
      const monthEnd   = endOfMonth(date);
      return {
        start: startOfWeek(monthStart, { weekStartsOn: weekStartDay }),
        end:   endOfWeek(monthEnd,     { weekStartsOn: weekStartDay }),
      };
    }
    default: // agenda, schedule (timeline), assets
      return { start: startOfMonth(date), end: endOfMonth(date) };
  }
}
