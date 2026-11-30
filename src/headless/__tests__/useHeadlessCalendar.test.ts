// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useHeadlessCalendar, headlessRange } from '../useHeadlessCalendar';
import type { WorksCalendarEvent } from '../../types/events';

const d = (iso: string) => new Date(iso);
const MAY_15 = d('2026-05-15T12:00:00Z');

const EVENTS: WorksCalendarEvent[] = [
  { id: 'a', title: 'Design review', start: d('2026-05-04T15:00:00Z'), end: d('2026-05-04T16:00:00Z'), category: 'meetings' },
  { id: 'b', title: 'Launch', start: d('2026-05-20T09:00:00Z'), end: d('2026-05-20T10:00:00Z'), category: 'milestones' },
  { id: 'c', title: 'Standup', start: d('2026-05-04T09:00:00Z'), end: d('2026-05-04T09:15:00Z'), rrule: 'FREQ=WEEKLY;COUNT=4', category: 'meetings' },
];

describe('headlessRange', () => {
  it('month covers whole weeks around the month', () => {
    const r = headlessRange('month', MAY_15, 0);
    expect(r.start).toEqual(d('2026-04-26T00:00:00Z'));
    expect(r.end.getUTCDate()).toBe(6); // Sat Jun 6
  });
  it('respects weekStartDay for week view', () => {
    expect(headlessRange('week', MAY_15, 1).start.getUTCDay()).toBe(1);
  });
});

describe('useHeadlessCalendar', () => {
  it('builds a month grid in rows of seven', () => {
    const { result } = renderHook(() => useHeadlessCalendar({ initialDate: MAY_15 }));
    expect(result.current.weeks).toHaveLength(6);
    expect(result.current.weeks.every((w) => w.length === 7)).toBe(true);
  });

  it('expands recurring events and sorts occurrences by start', () => {
    const { result } = renderHook(() => useHeadlessCalendar({ events: EVENTS, initialDate: MAY_15 }));
    const titles = result.current.occurrences.map((e) => e.title);
    expect(titles.filter((t) => t === 'Standup')).toHaveLength(4);
    const starts = result.current.occurrences.map((e) => +e.start);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });

  it('eventsOn returns the occurrences on a given day', () => {
    const { result } = renderHook(() => useHeadlessCalendar({ events: EVENTS, initialDate: MAY_15 }));
    expect(result.current.eventsOn(d('2026-05-04T00:00:00Z')).map((e) => e.title)).toEqual(['Standup', 'Design review']);
    expect(result.current.eventsOn(d('2026-05-11T00:00:00Z')).map((e) => e.title)).toEqual(['Standup']);
  });

  it('navigates by the period of the current view', () => {
    const { result } = renderHook(() => useHeadlessCalendar({ initialDate: MAY_15, initialView: 'week' }));
    act(() => result.current.next());
    expect(result.current.date).toEqual(d('2026-05-22T12:00:00Z'));
    act(() => { result.current.setView('day'); });
    act(() => result.current.prev());
    expect(result.current.date).toEqual(d('2026-05-21T12:00:00Z'));
  });

  it('only includes occurrences in the visible range', () => {
    const { result } = renderHook(() => useHeadlessCalendar({ events: EVENTS, initialDate: d('2026-05-20T12:00:00Z'), initialView: 'day' }));
    expect(result.current.occurrences.map((e) => e.title)).toEqual(['Launch']);
  });

  it('filters by category and clears filters', () => {
    const { result } = renderHook(() => useHeadlessCalendar({ events: EVENTS, initialDate: MAY_15 }));
    expect(result.current.categories).toEqual(expect.arrayContaining(['meetings', 'milestones']));
    act(() => result.current.toggleFilter('categories', 'milestones'));
    expect(result.current.occurrences.map((e) => e.title)).toEqual(['Launch']);
    act(() => result.current.clearFilters());
    expect(result.current.occurrences).toHaveLength(6);
  });

  it('searches by text', () => {
    const { result } = renderHook(() => useHeadlessCalendar({ events: EVENTS, initialDate: MAY_15 }));
    act(() => result.current.setSearch('launch'));
    expect(result.current.occurrences.map((e) => e.title)).toEqual(['Launch']);
  });

  it('fetches the visible range and merges fetched with static events', async () => {
    const fetchEvents = vi.fn(async () => [
      { id: 'f1', title: 'Fetched', start: d('2026-05-12T10:00:00Z'), end: d('2026-05-12T11:00:00Z') },
    ]);
    const { result } = renderHook(() => useHeadlessCalendar({ events: EVENTS, fetchEvents, initialDate: MAY_15 }));
    await waitFor(() => expect(result.current.occurrences.map((e) => e.title)).toContain('Fetched'));
    const [{ start, end }] = fetchEvents.mock.calls[0] as unknown as [{ start: Date; end: Date }];
    expect(start).toEqual(result.current.range.start);
    expect(end).toEqual(result.current.range.end);
    expect(result.current.loading).toBe(false);
  });

  it('is stable with no events option (no render loop)', async () => {
    const fetchEvents = vi.fn(async () => []);
    const { result } = renderHook(() => useHeadlessCalendar({ fetchEvents, initialDate: MAY_15 }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetchEvents).toHaveBeenCalledTimes(1);
  });
});
