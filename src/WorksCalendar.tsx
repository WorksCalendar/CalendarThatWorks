/**
 * WorksCalendar — the calendar with every built-in view (Month, Week, Day,
 * Agenda, Schedule, Base, Assets, Dispatch, Planner, Requests). Views other
 * than Month and Week appear once the owner enables them in config
 * (`display.enabledViews`).
 *
 * Apps that don't need the operations views should use `Calendar`, which
 * ships only the views it is given.
 */
import { createCalendarComponent } from './Calendar';
import { allBuiltinViews } from './views/defs/all';

export type { WorksCalendarEvent, CalendarView, CalendarRole, ScheduleInstantiationLimits, CalendarApi, WorksCalendarProps, DispatchMissionCandidate, DispatchMissionReadiness, DispatchEvaluator } from './WorksCalendar.types';

export const WorksCalendar = createCalendarComponent(allBuiltinViews, true, 'WorksCalendar');
