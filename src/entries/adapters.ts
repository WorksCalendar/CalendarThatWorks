/**
 * works-calendar/adapters — backend adapters and offline sync.
 *
 *   import { RestAdapter, SyncManager } from 'works-calendar/adapters';
 *
 * Each adapter takes the backend client/SDK from the host app, so none of
 * them adds a dependency.
 */
// ── Integration adapters ──────────────────────────────────────────────────────
export type {
  CalendarAdapter,
  AdapterChange,
  AdapterChangeCallback,
  AdapterUnsubscribe,
  AdapterStatus,
} from '../api/v1/adapters/CalendarAdapter';

export { RestAdapter }      from '../api/v1/adapters/RestAdapter';
export type { RestAdapterOptions }      from '../api/v1/adapters/RestAdapter';

export { SupabaseAdapter }  from '../api/v1/adapters/SupabaseAdapter';
export type { SupabaseAdapterOptions }  from '../api/v1/adapters/SupabaseAdapter';

export { ICSAdapter, serializeToICS } from '../api/v1/adapters/ICSAdapter';
export type { ICSAdapterOptions }  from '../api/v1/adapters/ICSAdapter';

export { WebSocketAdapter } from '../api/v1/adapters/WebSocketAdapter';
export type { WebSocketAdapterOptions } from '../api/v1/adapters/WebSocketAdapter';

export { FirebaseAdapter }   from '../api/v1/adapters/FirebaseAdapter';
export type { FirebaseAdapterOptions }   from '../api/v1/adapters/FirebaseAdapter';

export { PocketBaseAdapter } from '../api/v1/adapters/PocketBaseAdapter';
export type { PocketBaseAdapterOptions } from '../api/v1/adapters/PocketBaseAdapter';

// ── Sync infrastructure ───────────────────────────────────────────────────────
export { SyncQueue, SyncManager, clientWins, serverWins, latestWins, manualResolve, resolverFor, ConflictError } from '../api/v1/sync/index';
export type {
  SyncStatus,
  QueuedOperation,
  ConflictStrategy,
  ConflictResolver,
  SyncManagerOptions,
  SyncState,
  SyncStateListener,
  SyncUnsubscribe,
} from '../api/v1/sync/index';

// ── Server side: REST endpoint for RestAdapter (Next.js route handlers) ──────
export { createNextHandler } from '../api/v1/server/index';
export type { NextHandlerOptions, NextRouteHandlers } from '../api/v1/server/index';

// ── React hook: adapter + SyncManager wired together ────────────────────────
export { useSyncedCalendar } from '../hooks/useSyncedCalendar';
