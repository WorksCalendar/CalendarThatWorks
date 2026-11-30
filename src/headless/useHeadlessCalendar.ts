/**
 * useHeadlessCalendar — calendar state and data without any UI.
 *
 * For apps that render their own calendar (their own design system, a
 * React Native app, a custom grid) but want WorksCalendar's event handling:
 * merging static + fetched events, recurrence expansion, filtering and
 * period navigation. Uses the same engine as <Calendar>.
 *
 *   const cal = useHeadlessCalendar({ events, initialView: 'month' });
 *   cal.weeks.map((week) => week.map((day) => (
 *     <Cell key={+day} day={day} events={cal.eventsOn(day)} />
 *   )));
 *   <button onClick={cal.next}>Next</button>
 */
import { useCallback, useMemo, useState } from 'react';
import {
  addDays, addMonths, addWeeks, eachDayOfInterval, endOfDay, endOfMonth, endOfWeek,
  startOfDay, startOfMonth, startOfWeek,
} from 'date-fns';
import { CalendarEngine, fromLegacyEvents, occurrenceToLegacy } from 'works-calendar-engine';
import { mergeEventSources } from '../core/mergeEventSources';
import { useFetchEvents } from '../hooks/useFetchEvents';
import { applyFilters, getCategories, getResources } from '../filters/filterEngine';
import { DEFAULT_FILTER_SCHEMA } from '../filters/filterSchema';
import type { FilterField } from '../filters/filterSchema';
import { createInitialFilters } from '../filters/filterState';
import type { NormalizedEvent, WorksCalendarEvent } from '../types/events';
import type { WeekStartDay } from '../views/viewDefinition';

export type HeadlessView = 'month' | 'week' | 'day' | 'agenda';

export interface UseHeadlessCalendarOptions {
  /** Static events. Keep the array reference stable (state or useMemo). */
  events?: readonly WorksCalendarEvent[];
  /** Loads events for the visible range; re-runs when the range changes. */
  fetchEvents?: (args: { start: Date; end: Date; signal: AbortSignal }) => Promise<WorksCalendarEvent[]>;
  /** Defaults to 'month'. */
  initialView?: HeadlessView;
  /** Defaults to today. */
  initialDate?: Date;
  /** 0 = Sunday (default) … 6 = Saturday. */
  weekStartDay?: WeekStartDay;
  /** Filter fields; defaults to the built-in schema (categories, resources, search, …). */
  filterSchema?: FilterField[];
}

export interface HeadlessCalendar {
  view: HeadlessView;
  setView: (view: HeadlessView) => void;
  /** The focused date. */
  date: Date;
  setDate: (date: Date) => void;
  /** Move one period (month / week / day) forward or back. */
  next: () => void;
  prev: () => void;
  today: () => void;
  /** Visible range. Month covers whole weeks, so it includes adjacent-month days. */
  range: { start: Date; end: Date };
  /** Every day in `range`. */
  days: Date[];
  /** `days` in rows of seven — the month grid. */
  weeks: Date[][];
  /** Filtered occurrences in `range` (recurring events expanded), sorted by start. */
  occurrences: NormalizedEvent[];
  /** Occurrences that overlap the given day. */
  eventsOn: (day: Date) => NormalizedEvent[];
  /** True while `fetchEvents` is loading. */
  loading: boolean;
  /** The last `fetchEvents` error, if any. */
  error: unknown;
  filters: Record<string, unknown>;
  setFilter: (key: string, value: unknown) => void;
  /** Toggle one value of a multi-select filter (e.g. a category). */
  toggleFilter: (key: string, value: unknown) => void;
  clearFilters: () => void;
  setSearch: (text: string) => void;
  /** Categories / resources present in the events, for building filter UIs. */
  categories: string[];
  resources: string[];
}

const NO_EVENTS: readonly WorksCalendarEvent[] = [];

/** Visible range for a headless view. */
export function headlessRange(view: HeadlessView, date: Date, weekStartDay: WeekStartDay = 0): { start: Date; end: Date } {
  switch (view) {
    case 'day':
      return { start: startOfDay(date), end: endOfDay(date) };
    case 'week':
      return { start: startOfWeek(date, { weekStartsOn: weekStartDay }), end: endOfWeek(date, { weekStartsOn: weekStartDay }) };
    case 'agenda':
      return { start: startOfMonth(date), end: endOfMonth(date) };
    case 'month':
    default:
      return {
        start: startOfWeek(startOfMonth(date), { weekStartsOn: weekStartDay }),
        end: endOfWeek(endOfMonth(date), { weekStartsOn: weekStartDay }),
      };
  }
}

function step(view: HeadlessView, date: Date, direction: 1 | -1): Date {
  if (view === 'day') return addDays(date, direction);
  if (view === 'week') return addWeeks(date, direction);
  return addMonths(date, direction);
}

export function useHeadlessCalendar(options: UseHeadlessCalendarOptions = {}): HeadlessCalendar {
  const {
    events = NO_EVENTS,
    fetchEvents,
    initialView = 'month',
    initialDate,
    weekStartDay = 0,
    filterSchema = DEFAULT_FILTER_SCHEMA,
  } = options;

  const [view, setView] = useState<HeadlessView>(initialView);
  const [date, setDate] = useState<Date>(() => initialDate ?? new Date());
  const [filters, setFilters] = useState<Record<string, unknown>>(() => createInitialFilters(filterSchema));

  const range = useMemo(() => headlessRange(view, date, weekStartDay), [view, date, weekStartDay]);
  const rangeFn = useCallback(() => range, [range]);
  const { fetchedEvents, loading, error } = useFetchEvents<WorksCalendarEvent>(
    fetchEvents, view, date, weekStartDay, rangeFn,
  );

  const allEvents = useMemo(() => mergeEventSources(events, fetchedEvents), [events, fetchedEvents]);

  // Same expansion path as <Calendar>: load into the engine, then read the
  // occurrences that fall in the visible range.
  const engine = useMemo(() => new CalendarEngine(), []);
  const expanded = useMemo(() => {
    engine.setEvents(fromLegacyEvents(allEvents as unknown as Parameters<typeof fromLegacyEvents>[0]));
    return engine.getOccurrencesInRange(range.start, range.end).map(occurrenceToLegacy) as unknown as NormalizedEvent[];
  }, [engine, allEvents, range]);

  const occurrences = useMemo(
    () => [...applyFilters(expanded, filters, filterSchema)].sort((a, b) => +a.start - +b.start),
    [expanded, filters, filterSchema],
  );

  const days = useMemo(() => eachDayOfInterval(range), [range]);
  const weeks = useMemo(() => {
    const rows: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7));
    return rows;
  }, [days]);

  const eventsOn = useCallback((day: Date) => {
    const start = startOfDay(day);
    const end = endOfDay(day);
    return occurrences.filter((e) => e.start <= end && (e.end ?? e.start) >= start);
  }, [occurrences]);

  const categories = useMemo(() => getCategories(allEvents), [allEvents]);
  const resources = useMemo(() => getResources(allEvents), [allEvents]);

  const next = useCallback(() => setDate((d) => step(view, d, 1)), [view]);
  const prev = useCallback(() => setDate((d) => step(view, d, -1)), [view]);
  const today = useCallback(() => setDate(new Date()), []);

  const setFilter = useCallback((key: string, value: unknown) => {
    setFilters((f) => ({ ...f, [key]: value }));
  }, []);
  const toggleFilter = useCallback((key: string, value: unknown) => {
    setFilters((f) => {
      const current = f[key];
      const nextSet = new Set<unknown>(current instanceof Set ? current : Array.isArray(current) ? current : []);
      if (nextSet.has(value)) nextSet.delete(value); else nextSet.add(value);
      return { ...f, [key]: nextSet };
    });
  }, []);
  const clearFilters = useCallback(() => {
    setFilters(createInitialFilters(filterSchema));
  }, [filterSchema]);
  const setSearch = useCallback((text: string) => setFilter('search', text), [setFilter]);

  return {
    view, setView, date, setDate, next, prev, today,
    range, days, weeks, occurrences, eventsOn,
    loading, error,
    filters, setFilter, toggleFilter, clearFilters, setSearch,
    categories, resources,
  };
}
