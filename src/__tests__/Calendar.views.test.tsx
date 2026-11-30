// @vitest-environment happy-dom
/**
 * View plugins: `<Calendar views={…}>` renders exactly the views it is
 * given (built-in or custom); `<WorksCalendar>` keeps its config-driven
 * view list.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';
import { addDays, startOfDay } from 'date-fns';

import { Calendar } from '../Calendar.tsx';
import { WorksCalendar } from '../WorksCalendar.tsx';
import { monthView, weekView } from '../views/defs/core';
import { dispatchView } from '../views/defs/dispatch';
import type { CalendarViewDefinition } from '../views/viewDefinition';

afterEach(() => {
  localStorage.clear();
});

const tabIds = (c: HTMLElement) =>
  [...c.querySelectorAll('[data-wc-view-button]')].map((b) => b.getAttribute('data-wc-view-button'));

const today = new Date();
const events = [
  { id: 'e1', title: 'Standup', start: today, end: new Date(today.getTime() + 30 * 60_000) },
];

// Defined at module level so its identity (and its `range`) is stable.
const listView: CalendarViewDefinition = {
  id: 'list',
  label: 'List',
  render: (ctx) => (
    <ul aria-label={`${ctx.labels.event} list`}>
      {ctx.events.map((e) => (
        <li key={e.id}>
          <button type="button" onClick={() => ctx.onEventClick(e)}>{e.title}</button>
        </li>
      ))}
    </ul>
  ),
};

describe('Calendar', () => {
  it('offers the five general-purpose views by default, with no config', () => {
    const { container } = render(<Calendar calendarId="cal-default" events={[]} />);
    expect(tabIds(container)).toEqual(['month', 'week', 'day', 'agenda', 'schedule']);
  });

  it('offers exactly the views it is given', () => {
    const { container } = render(
      <Calendar calendarId="cal-pick" events={[]} views={[monthView, weekView, dispatchView]} />,
    );
    expect(tabIds(container)).toEqual(['month', 'week', 'dispatch']);
  });

  it('renders a custom view with the filtered events', async () => {
    render(<Calendar calendarId="cal-custom" events={events} views={[monthView, listView]} initialView="list" />);
    const list = await screen.findByRole('list', { name: 'Event list' });
    expect(list).toHaveTextContent('Standup');
  });

  it('switches between a custom view and a built-in view', async () => {
    const { container } = render(
      <Calendar calendarId="cal-switch" events={events} views={[monthView, listView]} />,
    );
    expect(screen.queryByRole('list', { name: 'Event list' })).not.toBeInTheDocument();
    fireEvent.click(container.querySelector('[data-wc-view-button="list"]')!);
    expect(await screen.findByRole('list', { name: 'Event list' })).toBeInTheDocument();
    fireEvent.click(container.querySelector('[data-wc-view-button="month"]')!);
    await waitFor(() => expect(screen.queryByRole('list', { name: 'Event list' })).not.toBeInTheDocument());
  });

  it('starts on the first view when Month is not offered', async () => {
    render(<Calendar calendarId="cal-nomonth" events={events} views={[listView]} />);
    expect(await screen.findByRole('list', { name: 'Event list' })).toBeInTheDocument();
  });

  it("fetches the custom view's range", async () => {
    const rangeStart = startOfDay(today);
    const rangeEnd = addDays(rangeStart, 3);
    const threeDayView: CalendarViewDefinition = { ...listView, id: 'three', range: () => ({ start: rangeStart, end: rangeEnd }) };
    const fetchEvents = vi.fn(async () => []);
    await act(async () => {
      render(<Calendar calendarId="cal-range" fetchEvents={fetchEvents} views={[threeDayView]} />);
    });
    await waitFor(() => expect(fetchEvents).toHaveBeenCalled());
    const last = fetchEvents.mock.calls.at(-1) as unknown as [{ start: Date; end: Date }];
    expect(last[0].start).toEqual(rangeStart);
    expect(last[0].end).toEqual(rangeEnd);
  });
});

describe('WorksCalendar', () => {
  it('keeps its config-driven default view list', () => {
    // DEFAULT_CONFIG.display.enabledViews adds six views to the always-on
    // Month and Week; Planner and Requests stay off until enabled.
    const { container } = render(<WorksCalendar calendarId="wc-default" events={[]} />);
    expect(tabIds(container)).toEqual(['month', 'week', 'day', 'agenda', 'schedule', 'base', 'assets', 'dispatch']);
  });

  it('shows enabled domain views from config', () => {
    localStorage.setItem('wc-config-wc-enabled', JSON.stringify({ display: { enabledViews: ['dispatch', 'requests'] } }));
    const { container } = render(<WorksCalendar calendarId="wc-enabled" events={[]} />);
    expect(tabIds(container)).toEqual(['month', 'week', 'dispatch', 'requests']);
  });
});

describe('built-in view definitions', () => {
  it('explain how to use them when rendered outside a calendar', () => {
    expect(() => monthView.render({} as never)).toThrow(/rendered by <Calendar> or <WorksCalendar>/);
  });
});
