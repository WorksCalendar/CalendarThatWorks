/**
 * works-calendar/workflow — approvals, the workflow DSL, notification
 * channels and the lifecycle event bus.
 *
 *   import { advanceWorkflow, WORKFLOW_TEMPLATES } from 'works-calendar/workflow';
 */

// ── Approvals ───────────────────────────────────────────────────────────────
export { transitionApproval, legalActionsFrom, LEGAL_TRANSITIONS } from '../core/approvals/transitions';
export type { TransitionInput, TransitionResult, TransitionError, TransitionErrorCode } from '../core/approvals/transitions';
export { verifyAuditChain, appendAuditEntry } from 'works-calendar-engine';

// ── Workflow DSL ────────────────────────────────────────────────────────────
export { advance as advanceWorkflow, tick as tickWorkflow } from '../core/workflow/advance';
export type {
  WorkflowAction, WorkflowEmitEvent, AdvanceInput, AdvanceResult,
} from '../core/workflow/advance';
export { useWorkflowTicker } from '../hooks/useWorkflowTicker';
export type { UseWorkflowTickerOptions } from '../hooks/useWorkflowTicker';
export { evaluate as evaluateExpression, evaluateBool as evaluateExpressionBool, ExpressionError } from '../core/workflow/expression';
export { interpolateTemplate, tryInterpolateTemplate, TemplateError } from '../core/workflow/templateInterpolate';
export {
  createChannelRegistry, dispatchWorkflowEvents,
  createSlackChannel, createEmailChannel, createWebhookChannel,
} from '../core/workflow/channels';
export type {
  WorkflowChannelAdapter, WorkflowChannelRegistry,
  ChannelDispatchPayload, ChannelDispatchOutcome, WorkflowDispatchReport,
  SlackChannelOptions, EmailChannelOptions, WebhookChannelOptions,
} from '../core/workflow/channels';
export { validateWorkflow, validateExpressionSyntax, validateTemplateSyntax, hasBlockingErrors } from '../core/workflow/validate';
export type {
  ValidationCode, ValidationIssue, ValidationSeverity, ValidateWorkflowOptions,
} from '../core/workflow/validate';
export type {
  Workflow, WorkflowNode, WorkflowEdge, WorkflowInstance, WorkflowInstanceStatus,
  WorkflowHistoryEntry, WorkflowOutcome, WorkflowTrigger, EdgeGuard,
  WorkflowConditionNode, WorkflowApprovalNode, WorkflowNotifyNode, WorkflowTerminalNode,
  WorkflowParallelNode, WorkflowJoinNode, ParallelMode,
  ParallelBranchState, WorkflowParallelFrame,
  TimeoutBehavior,
} from '../core/workflow/workflowSchema';
export { findNode as findWorkflowNode, resolveNextEdge as resolveWorkflowEdge } from '../core/workflow/workflowSchema';
export {
  WORKFLOW_TEMPLATES,
  singleApproverWorkflow, twoTierApproverWorkflow, conditionalByCostWorkflow,
  slaEscalationWorkflow, parallelSecurityAndFinanceApproval,
} from '../core/workflow/templates';

// ── Lifecycle event bus ─────────────────────────────────────────────────────
export { EventBus, channelForApprovalTransition } from 'works-calendar-engine';
export type {
  EventBusChannel, BookingChannel, AssignmentChannel,
  BookingLifecyclePayload, AssignmentLifecyclePayload,
  EventBusPayload, EventBusHandler, EventBusUnsubscribe, EventBusOptions,
} from 'works-calendar-engine';

// ── View ────────────────────────────────────────────────────────────────────
/** Approval queue view for `<Calendar views={[…]}>`. */
export { requestsView } from '../views/defs/requests';
