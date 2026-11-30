import { lazy } from 'react';
import type { ComponentProps } from 'react';
import { builtinView } from './builtinContext';
import type { CalendarViewDefinition } from '../viewDefinition';

const BaseGanttView = lazy(() => import('../BaseGanttView'));

/** Gantt of employees, assets and base events, per location. */
export const baseView: CalendarViewDefinition = builtinView({
  id: 'base',
  label: 'Base',
  hint: 'Gantt-style — employees, aircraft, and base events side by side',
  group: 'calendar',
  render: (_ctx, g) => (
    <BaseGanttView {...({
      currentDate: g.cal.currentDate,
      events: g.visibleEvents,
      onEventClick: g.handleEventClick,
      employees: g.configuredEmployees,
      assets: g.effectiveAssets ?? [],
      bases: g.configuredBases,
      regions: g.configuredRegions,
      locationLabel: g.locationLabel,
      assetsLabel: g.assetsLabel,
      selectedBaseIds: g.selectedBaseIds,
      onBaseSelectionChange: g.setSelectedBaseIds,
      dayWindow: g.cal.dayWindow,
    } as unknown as ComponentProps<typeof BaseGanttView>)} />
  ),
});
