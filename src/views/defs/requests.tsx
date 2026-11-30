import { lazy } from 'react';
import type { ComponentProps } from 'react';
import { builtinView } from './builtinContext';
import type { CalendarViewDefinition } from '../viewDefinition';

const RequestQueueView = lazy(() => import('../RequestQueueView'));

/** Approval queue: approve, deny or escalate pending requests. */
export const requestsView: CalendarViewDefinition = builtinView({
  id: 'requests',
  label: 'Requests',
  hint: 'Pending approval queue — approve, deny, or escalate requests',
  group: 'operations',
  render: (_ctx, g) => (
    <RequestQueueView
      events={g.approvalRequestEvents as unknown as ComponentProps<typeof RequestQueueView>['events']}
      approvalsConfig={g.ownerCfg.config.approvals}
      onApprovalAction={g.onApprovalAction as unknown as ComponentProps<typeof RequestQueueView>['onApprovalAction']}
      onEventClick={g.handleEventClick as unknown as ComponentProps<typeof RequestQueueView>['onEventClick']}
    />
  ),
});
