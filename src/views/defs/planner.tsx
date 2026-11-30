import { lazy } from 'react';
import { builtinView } from './builtinContext';
import type { CalendarViewDefinition } from '../viewDefinition';

const PlannerView = lazy(() => import('../PlannerView'));

/** Resource allocation scaffold (presentational). */
export const plannerView: CalendarViewDefinition = builtinView({
  id: 'planner',
  label: 'Planner',
  hint: 'Allocate resources to a job and check conflicts before committing',
  group: 'operations',
  ownsChrome: true,
  render: (ctx) => <PlannerView viewSwitcher={ctx.viewSwitcher} />,
});
