/**
 * Every view shipped with the library, in switcher order. `WorksCalendar`
 * uses this list; importing it pulls in all domain views (lazily loaded).
 */
import { monthView, weekView, dayView, agendaView, scheduleView } from './core';
import { baseView } from './base';
import { assetsView } from './assets';
import { dispatchView } from './dispatch';
import { plannerView } from './planner';
import { requestsView } from './requests';
import type { CalendarViewDefinition } from '../viewDefinition';

export const allBuiltinViews: readonly CalendarViewDefinition[] = [
  monthView, weekView, dayView, agendaView, scheduleView,
  baseView, assetsView, dispatchView, plannerView, requestsView,
];
