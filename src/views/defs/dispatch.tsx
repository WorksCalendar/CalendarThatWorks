import { lazy } from 'react';
import type { ComponentProps } from 'react';
import { builtinView } from './builtinContext';
import type { CalendarViewDefinition } from '../viewDefinition';

const DispatchView = lazy(() => import('../DispatchView'));

/** Fleet readiness board at a moment in time. */
export const dispatchView: CalendarViewDefinition = builtinView({
  id: 'dispatch',
  label: 'Dispatch',
  hint: 'Fleet readiness at a moment in time — what can launch now?',
  group: 'operations',
  ownsChrome: true,
  render: (ctx, g) => (
    <DispatchView {...({
      events: g.expandedEvents,
      employees: g.configuredEmployees,
      assets: g.effectiveAssets ?? [],
      bases: g.configuredBases,
      locationLabel: g.locationLabel,
      label: g.assetsLabel,
      onEventClick: g.handleEventClick,
      missions: g.dispatchMissions,
      evaluateForMission: g.dispatchEvaluator,
      onAssign: g.onDispatchAssign,
      // Share `cal.currentDate` with the dispatch board so the calendar's
      // source of truth flows both ways — scrubbing the dispatch slider
      // updates the date that Month / Week / Day all read from, and
      // vice-versa.
      currentDate: g.cal.currentDate,
      onCurrentDateChange: g.cal.setCurrentDate,
      getRouteWaypoints: g.getRouteWaypoints,
      onAsOfChange: g.cal.setCurrentDate,
      viewSwitcher: ctx.viewSwitcher,
    } as unknown as ComponentProps<typeof DispatchView>)} />
  ),
});
