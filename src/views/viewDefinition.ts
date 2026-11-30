/**
 * View plugins.
 *
 * A calendar view is a plain object: an id, a label for the view switcher,
 * and a `render` function. `<Calendar views={[…]} />` renders whichever
 * views it is given, so apps only ship the views they use.
 *
 *   import { Calendar, monthView, weekView } from 'works-calendar';
 *   import { dispatchView } from 'works-calendar/dispatch';
 *
 *   <Calendar views={[monthView, weekView, dispatchView]} events={events} />
 *
 * Custom views receive a {@link ViewContext}:
 *
 *   const listView: CalendarViewDefinition = {
 *     id: 'list',
 *     label: 'List',
 *     render: (ctx) => <ul>{ctx.events.map((e) => <li key={e.id}>{e.title}</li>)}</ul>,
 *   };
 */
import type { ReactNode } from 'react';
import type { NormalizedEvent } from '../types/events';
import type { ResolvedLabels } from '../core/config/resolveLabels';

export type WeekStartDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Everything a view needs from the calendar shell. */
export interface ViewContext {
  /** The date the calendar is focused on. */
  currentDate: Date;
  /** Move the calendar's focus date (keeps every view in sync). */
  setCurrentDate: (date: Date) => void;
  /** Events after filters, search and recurrence expansion. */
  events: NormalizedEvent[];
  /** Open the event (detail / edit form, per the calendar's permissions). */
  onEventClick: (event: NormalizedEvent) => void;
  /** Report a user-selected time range, e.g. to create an event. */
  onDateSelect: (start: Date, end: Date, resourceId?: string) => void;
  weekStartDay: WeekStartDay;
  /** Profile-aware labels ("Truck" / "Load" / …). */
  labels: ResolvedLabels;
  /**
   * The view switcher, for views with `ownsChrome: true` to place in their
   * own header. Null when the shared toolbar already shows it.
   */
  viewSwitcher: ReactNode;
}

export interface CalendarViewDefinition {
  /** Unique id; also what `initialView`, saved views and `onViewChange` use. */
  id: string;
  /** View switcher label. */
  label: string;
  /** Tooltip in the view switcher. */
  hint?: string;
  /** Which switcher group the view belongs to. Defaults to 'calendar'. */
  group?: 'calendar' | 'operations';
  /**
   * The view draws its own pane controls; the calendar then skips the
   * filter strip above the view.
   */
  ownsChrome?: boolean;
  /**
   * Only used by `WorksCalendar`, which hides views the owner hasn't enabled
   * in config unless they are `alwaysOn`. `Calendar` shows every view it is
   * given.
   */
  alwaysOn?: boolean;
  /**
   * Horizontal swipe on touch devices moves to the previous / next period.
   * Leave off for views that scroll horizontally themselves.
   */
  swipeNavigation?: boolean;
  /**
   * Date range the view displays, used to fetch events (`fetchEvents`).
   * Defaults to the calendar month containing `date`.
   */
  range?(date: Date, weekStartDay: WeekStartDay): { start: Date; end: Date };
  render(ctx: ViewContext): ReactNode;
}
