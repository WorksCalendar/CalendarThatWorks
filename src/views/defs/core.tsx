/**
 * The general-purpose views: Month, Week, Day, Agenda and Schedule.
 * `Calendar` uses these by default.
 */
import { lazy } from 'react';
import type { ComponentProps } from 'react';
import MonthView from '../MonthView';
import WeekView from '../WeekView';
import ScheduleView from '../ScheduleView';
import { builtinView } from './builtinContext';
import type { CalendarViewDefinition } from '../viewDefinition';

const DayView    = lazy(() => import('../DayView'));
const AgendaView = lazy(() => import('../AgendaView'));

export const monthView: CalendarViewDefinition = builtinView({
  id: 'month',
  swipeNavigation: true,
  label: 'Month',
  alwaysOn: true,
  hint: 'Scheduled events — appointments, missions, PTO',
  group: 'calendar',
  // Cast: SharedViewProps uses NormalizedEvent callbacks; the time-grid views use their own internal event aliases
  render: (_ctx, g) => (
    <MonthView {...(g.sharedViewProps as unknown as ComponentProps<typeof MonthView>)} canAddOnDay={!!g.hasAddButton} />
  ),
});

export const weekView: CalendarViewDefinition = builtinView({
  id: 'week',
  swipeNavigation: true,
  label: 'Week',
  alwaysOn: true,
  hint: 'Scheduled events by day — not staffing or on-call',
  group: 'calendar',
  render: (_ctx, g) => <WeekView {...(g.sharedViewProps as unknown as ComponentProps<typeof WeekView>)} />,
});

export const dayView: CalendarViewDefinition = builtinView({
  id: 'day',
  swipeNavigation: true,
  label: 'Day',
  group: 'calendar',
  render: (_ctx, g) => <DayView {...(g.sharedViewProps as unknown as ComponentProps<typeof DayView>)} />,
});

export const agendaView: CalendarViewDefinition = builtinView({
  id: 'agenda',
  swipeNavigation: true,
  label: 'Agenda',
  group: 'calendar',
  render: (_ctx, g) => (
    <AgendaView {...({
      currentDate: g.cal.currentDate,
      events: g.visibleEvents,
      onEventClick: g.handleEventClick,
      onEventGroupChange: g.sharedViewProps.onEventGroupChange,
      groupBy: g.activeGroupBy,
      sort: g.activeSort,
      showAllGroups: g.activeShowAllGroups,
      employees: g.configuredEmployees,
    } as unknown as ComponentProps<typeof AgendaView>)} />
  ),
});

export const scheduleView: CalendarViewDefinition = builtinView({
  id: 'schedule',
  swipeNavigation: true,
  label: 'Schedule',
  hint: 'Staffing — day/night shifts, on-call rotation, duty status',
  group: 'calendar',
  render: (_ctx, g) => (
    <ScheduleView
      currentDate={g.cal.currentDate}
      events={g.visibleEvents}
      onEventClick={g.handleEventClick as unknown as (ev: unknown) => void}
      onEventGroupChange={g.sharedViewProps.onEventGroupChange as unknown as ComponentProps<typeof ScheduleView>['onEventGroupChange']}
      onDateSelect={g.handleScheduleDateSelect as unknown as ComponentProps<typeof ScheduleView>['onDateSelect']}
      employees={g.configuredEmployees as unknown as ComponentProps<typeof ScheduleView>['employees']}
      onEmployeeAdd={g.perms.canManagePeople ? g.handleEmployeeAddInternal : undefined}
      onEmployeeDelete={g.perms.canManagePeople ? g.handleEmployeeDeleteInternal as unknown as ComponentProps<typeof ScheduleView>['onEmployeeDelete'] : undefined}
      onShiftStatusChange={g.handleShiftStatusChange as unknown as ComponentProps<typeof ScheduleView>['onShiftStatusChange']}
      onCoverageAssign={g.handleCoverageAssign as unknown as ComponentProps<typeof ScheduleView>['onCoverageAssign']}
      onEmployeeAction={g.handleEmployeeAction as unknown as ComponentProps<typeof ScheduleView>['onEmployeeAction']}
      groupBy={g.activeGroupBy}
      sort={g.activeSort}
      roles={(g.ownerCfg.config.team?.roles as unknown as string[] | undefined) ?? []}
      bases={(g.ownerCfg.config.team?.bases as unknown as Array<{ id: string; name: string }> | undefined) ?? []}
      dayWindow={g.cal.dayWindow}
    />
  ),
});

/** Default views for `<Calendar>`. */
export const coreViews: readonly CalendarViewDefinition[] = [
  monthView, weekView, dayView, agendaView, scheduleView,
];
