/**
 * WorksCalendar — the calendar with every built-in view (Month, Week, Day,
 * Agenda, Schedule, Base, Assets, Dispatch, Planner, Requests). Views other
 * than Month and Week appear once the owner enables them in config
 * (`display.enabledViews`).
 *
 * It also includes the guided setup landing (`showSetupLanding`) and the
 * approval-flow builder tab in settings. Apps that don't need the
 * operations views or those admin tools should use `Calendar`, which ships
 * only what it is given.
 */
import { lazy } from 'react';
import { createCalendarComponent } from './Calendar';
import { allBuiltinViews } from './views/defs/all';

export type { WorksCalendarEvent, CalendarView, CalendarRole, ScheduleInstantiationLimits, CalendarApi, WorksCalendarProps, DispatchMissionCandidate, DispatchMissionReadiness, DispatchEvaluator } from './WorksCalendar.types';

export const WorksCalendar = createCalendarComponent(allBuiltinViews, true, 'WorksCalendar', {
  SetupLanding: lazy(() => import('./ui/SetupLanding')),
  ApprovalFlowsTab: lazy(() => import('./ui/ApprovalFlowsTab')),
});
