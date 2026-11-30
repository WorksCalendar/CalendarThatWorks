import { Suspense } from 'react';
import type { ReactNode, MutableRefObject } from 'react';
import ActiveFilterStrip from './ActiveFilterStrip';
import type { CalendarViewDefinition, ViewContext, WeekStartDay } from '../views/viewDefinition';
import { BUILTIN_CONTEXT, type BuiltinViewContext } from '../views/defs/builtinContext';
import styles from '../WorksCalendar.module.css';
import type { CalObject } from '../hooks/useCalendarSetup';
import type { OwnerCfgHandle } from '../hooks/useOwnerConfig';
import type { PermissionCaps } from '../types/ui';
import type { FilterField } from '../filters/filterSchema';
import type { NormalizedEvent } from '../types/events';
import type {
  OwnerConfig,
  WorksCalendarProps,
  EmployeeRecord,
  EmployeeId,
  EmployeeActionInput,
  DispatchMissionCandidate,
  DispatchEvaluator,
} from '../WorksCalendar.types';
import type { GroupLevel } from './GroupsPanel';
import type { ResolvedLabels } from '../core/config/resolveLabels';
import type { ScheduleTemplateV1 } from '../api/v1/templates';
import type { GroupByInput } from '../hooks/useNormalizedConfig';
import type { SortConfig } from '../types/grouping';
import type {
  AssetsZoomLevel,
  LocationProvider,
  LocationData,
} from '../types/assets';
import type { ResourcePool } from 'works-calendar-engine';
import type { FormEventDraft } from '../hooks/useModalState';

interface SharedViewProps {
  currentDate: Date;
  events: NormalizedEvent[];
  onEventClick?: ((event: NormalizedEvent) => void) | undefined;
  onEventMove?: ((event: NormalizedEvent, newStart: Date, newEnd: Date) => void) | undefined;
  onEventResize?: ((event: NormalizedEvent, newStart: Date, newEnd: Date) => void) | undefined;
  onEventGroupChange?: ((event: NormalizedEvent, patch: Record<string, unknown>) => void) | undefined;
  onDateSelect?: ((start: Date, end: Date, resourceId?: string) => void) | undefined;
  config?: OwnerConfig | undefined;
  weekStartDay?: number | undefined;
  pillHoverTitle?: boolean | undefined;
  groupBy?: GroupByInput | undefined;
  sort?: SortConfig[] | null | undefined;
  showAllGroups?: boolean | undefined;
}

export interface CalendarViewGridProps {
  cal: CalObject;
  ownerCfg: OwnerCfgHandle;
  perms: PermissionCaps;
  schema: FilterField[];
  filterBarSchema: FilterField[];
  // Sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  sidebarGroupLevels: GroupLevel[];
  // Add buttons
  hasAddButton: boolean;
  hasScheduleTemplates: boolean;
  hasImport: boolean;
  profileLabels: ResolvedLabels;
  visibleScheduleTemplates: ScheduleTemplateV1[];
  onScheduleTemplateAnalytics: ((payload: Record<string, unknown>) => void) | undefined;
  // Events
  visibleEvents: NormalizedEvent[];
  expandedEvents: NormalizedEvent[];
  approvalRequestEvents: NormalizedEvent[];
  isEmpty: boolean;
  emptyState: ReactNode;
  sharedViewProps: SharedViewProps;
  // Swipe / edit
  swipeAreaRef: MutableRefObject<HTMLDivElement | null>;
  lastClickCoordsRef: MutableRefObject<{ x: number; y: number }>;
  editMode: boolean;
  // Groups
  activeGroupBy: GroupByInput;
  activeSort: SortConfig[] | null;
  activeShowAllGroups: boolean;
  // People
  configuredEmployees: EmployeeRecord[];
  // Assets / dispatch
  effectiveAssets: Array<{ id: string; label: string; group?: string | undefined; meta?: Record<string, unknown> | undefined }> | undefined;
  configuredBases: Record<string, unknown>[];
  configuredRegions: Record<string, unknown>[];
  locationLabel: string;
  assetsLabel: string;
  selectedBaseIds: string[];
  setSelectedBaseIds: (ids: string[]) => void;
  categoriesConfig: WorksCalendarProps['categoriesConfig'];
  rawPools: ResourcePool[] | undefined;
  strictAssetFiltering: boolean | undefined;
  resolveResourceLabel: ((resourceId: string) => string) | undefined;
  activeAssetsZoom: AssetsZoomLevel;
  setActiveAssetsZoom: (zoom: AssetsZoomLevel) => void;
  activeAssetsCollapsed: Set<string>;
  setActiveAssetsCollapsed: (v: Set<string>) => void;
  effectiveLocationProvider: LocationProvider | undefined;
  renderAssetLocation: ((locationData: LocationData | null, asset: { id: string }) => ReactNode) | undefined;
  renderPoolLocation: ((pool: { id: string; memberIds: readonly string[] }) => ReactNode) | undefined;
  renderAssetBadges: ((asset: { id: string }) => ReactNode) | undefined;
  dispatchMissions: DispatchMissionCandidate[] | undefined;
  dispatchEvaluator: DispatchEvaluator | undefined;
  onDispatchAssign: ((assetId: string, missionId: string | null, asOf: Date) => void) | undefined;
  getRouteWaypoints?: WorksCalendarProps['getRouteWaypoints'];
  onApprovalAction: WorksCalendarProps['onApprovalAction'];
  canRequestAsset: boolean;
  // Handlers
  setFormEvent: (ev: FormEventDraft | null) => void;
  setScheduleOpen: (v: boolean) => void;
  setImportOpen: (v: boolean) => void;
  setAssetRequestOpen: (v: boolean) => void;
  setActiveGroupBy: (v: GroupByInput) => void;
  handleClearFilters: () => void;
  handleScheduleDateSelect: (start: Date, end: Date, resourceId: string) => void;
  handlePoolDateSelect: (start: Date, end: Date, poolId: string) => void;
  handleEmployeeAddInternal: (member: EmployeeRecord) => void;
  handleEmployeeDeleteInternal: (id: EmployeeId) => void;
  handleShiftStatusChange: (ev: NormalizedEvent, status: string | null | undefined) => void;
  handleCoverageAssign: (ev: NormalizedEvent, coveringEmployeeId: string | number | null | undefined) => void;
  handleEmployeeAction: (empId: EmployeeId, actionInput: string | EmployeeActionInput) => void;
  handleEventClick: (ev: NormalizedEvent) => void;
  /** True when the current view paints its own full pane chrome. Skips
   *  the SubToolbar + active-filter strip the standard views use. */
  viewOwnsChrome?: boolean;
  /** Ready-to-render view switcher node, passed to chrome-owning views
   *  so they can slot it into their own header. */
  viewSwitcher?: ReactNode;
  /** The views this calendar can show; the one matching `cal.view` renders. */
  viewDefs: readonly CalendarViewDefinition[];
}

export default function CalendarViewGrid(props: CalendarViewGridProps) {
  // Most props are read by the view definitions (views/defs/*) through the
  // built-in view context; the grid itself only needs the pane plumbing.
  const {
    cal, schema, handleClearFilters,
    isEmpty, emptyState, swipeAreaRef, lastClickCoordsRef, editMode,
    viewOwnsChrome, viewDefs,
  } = props;
  return (
    <div className={styles['mainPane']} data-wc-chrome={viewOwnsChrome ? 'view-owned' : undefined}>
      <div className={styles['calendarCard']} data-wc-chrome={viewOwnsChrome ? 'view-owned' : undefined}>
        {!viewOwnsChrome && (
          <ActiveFilterStrip
            filters={cal.filters as Record<string, unknown>}
            schema={schema}
            onChange={(key, value) => cal.setFilter(key, value)}
            onClear={(key) => cal.clearFilter(key)}
            onClearAll={handleClearFilters}
          />
        )}
        <div
          ref={swipeAreaRef}
          className={styles['viewArea']}
          onClickCapture={editMode ? (e) => {
            lastClickCoordsRef.current = { x: e.clientX, y: e.clientY };
          } : undefined}
        >
          {isEmpty && emptyState ? (
            <div className={styles['emptyStateWrap']}>{emptyState}</div>
          ) : (
            <Suspense fallback={null}>
              {renderView(viewDefs.find((v) => v.id === cal.view), props)}
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

function renderView(def: CalendarViewDefinition | undefined, grid: CalendarViewGridProps): ReactNode {
  if (!def) return null;
  const { cal, sharedViewProps } = grid;
  const ctx: ViewContext & BuiltinViewContext = {
    currentDate: cal.currentDate,
    setCurrentDate: cal.setCurrentDate,
    events: grid.visibleEvents,
    onEventClick: grid.handleEventClick,
    onDateSelect: (start, end, resourceId) => sharedViewProps.onDateSelect?.(start, end, resourceId),
    weekStartDay: (sharedViewProps.weekStartDay ?? 0) as WeekStartDay,
    labels: grid.profileLabels,
    viewSwitcher: grid.viewSwitcher ?? null,
    [BUILTIN_CONTEXT]: grid,
  };
  return def.render(ctx);
}
