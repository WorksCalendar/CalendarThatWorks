import type { Dispatch, ReactNode, SetStateAction } from 'react';
import SearchBar from './SearchBar';
import TimezonePicker from './TimezonePicker';
import { startOfWeek, endOfWeek } from 'date-fns';
import { useDateFormat, type DateFormatter } from '../core/locale';
import { Sparkles } from './icons';
import type { EventTemplateV1 } from '../api/v1/templates';
import { AppHeader } from './AppHeader';
import { ViewSwitcher } from './ViewSwitcher';
import { DatePickerDropdown } from './DatePickerDropdown';
import { DayWindowPills } from './DayWindowPills';
import type { ViewDef } from '../core/calendarViewConfig';
import { captureSavedViewFields } from '../core/viewScope';
import { buildActiveFilterPills, buildFilterSummary } from '../filters/filterState';
import { useCalendarSetup } from '../hooks/useCalendarSetup';
import { useOwnerConfig } from '../hooks/useOwnerConfig';
import { useSavedViews } from '../hooks/useSavedViews';
import type { SaveViewOptions } from '../hooks/useSavedViews';
import type { SavedViewCaptureField } from '../core/viewScope';
import type { InlineEditTarget } from '../hooks/useModalState';
import type { CalendarApi, WorksCalendarProps } from '../WorksCalendar.types';
import type { NormalizedEvent } from '../types/events';
import type { FilterField } from '../filters/filterSchema';
import type { SidebarTab } from './FilterGroupSidebar';
import type { GroupByInput } from '../hooks/useNormalizedConfig';
import styles from '../WorksCalendar.module.css';
import { useMessages } from '../core/messages';

type CalendarHandle = ReturnType<typeof useCalendarSetup>['cal'];
type OwnerCfgHandle = ReturnType<typeof useOwnerConfig>;
type SavedViewsHandle = ReturnType<typeof useSavedViews>;
type CaptureCtx = Pick<SaveViewOptions, SavedViewCaptureField>;

export interface CalendarToolbarProps {
  cal: CalendarHandle;
  operationsView?: boolean;
  primaryActions?: ReactNode;
  toolbarSlot?: NonNullable<WorksCalendarProps['layoutSlots']>['toolbar'];
  ownerCfg: OwnerCfgHandle;
  api: CalendarApi;
  renderToolbar?: WorksCalendarProps['renderToolbar'];
  renderSavedViewsBar?: WorksCalendarProps['renderSavedViewsBar'];
  renderFilterBar?: WorksCalendarProps['renderFilterBar'];
  focusChips?: unknown;
  logoSrc?: string | undefined;
  logoAlt?: string | undefined;
  devMode: boolean;
  calendarTitle: string;
  fetchLoading: boolean;
  editMode: boolean;
  setEditMode: Dispatch<SetStateAction<boolean>>;
  setInlineEditTarget: (target: InlineEditTarget | null) => void;
  setHelpOpen: (v: boolean) => void;
  savedViews: SavedViewsHandle;
  savedViewActiveId: string | null;
  savedViewDirty: boolean;
  handleApplyView: (savedView: { id: string; [key: string]: unknown }) => void;
  handleDeleteView: (id: string) => void;
  handleClearFilters: () => void;
  savedViewCaptureCtx: CaptureCtx;
  activeGroupBy: GroupByInput | null;
  VIEWS: readonly ViewDef[];
  setSidebarOpen: (v: boolean) => void;
  setSidebarInitialTab: Dispatch<SetStateAction<SidebarTab>>;
  handleScopeClick: () => void;
  schema: FilterField[];
  filterBarSchema: FilterField[];
  scopedEvents: readonly NormalizedEvent[];
  locationLabel: string;
  assetsLabel: string;
  weekStartDay: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hasAddButton?: boolean;
  hideEventTemplates?: boolean;
  eventTemplates?: EventTemplateV1[];
  showSearch?: boolean;
  /** Render the view-switcher tabs in the toolbar. Defaults to `true`. */
  showViewSwitcher?: boolean;
  showTimezonePicker?: boolean;
  displayTimezone?: string;
  onTimezoneChange?: (tz: string) => void;
}

function getDateLabel(view: string, currentDate: Date, weekStartDay: 0 | 1 | 2 | 3 | 4 | 5 | 6, format: DateFormatter) {
  switch (view) {
    case 'day':
      return format(currentDate, 'EEEE, MMMM d, yyyy');
    case 'week': {
      const ws = startOfWeek(currentDate, { weekStartsOn: weekStartDay });
      const we = endOfWeek(currentDate,   { weekStartsOn: weekStartDay });
      const sameMo = ws.getMonth() === we.getMonth();
      const sameYr = ws.getFullYear() === we.getFullYear();
      if (sameMo)  return `${format(ws, 'MMM d')} – ${format(we, 'd, yyyy')}`;
      if (sameYr)  return `${format(ws, 'MMM d')} – ${format(we, 'MMM d, yyyy')}`;
      return `${format(ws, 'MMM d, yyyy')} – ${format(we, 'MMM d, yyyy')}`;
    }
    default:
      return format(currentDate, 'MMMM yyyy');
  }
}

export default function CalendarToolbar({
  cal, ownerCfg, api, operationsView, toolbarSlot, primaryActions,
  renderToolbar, renderSavedViewsBar, renderFilterBar,
  logoSrc, logoAlt, devMode, calendarTitle, fetchLoading,
  editMode, setEditMode, setInlineEditTarget, setHelpOpen,
  savedViews, savedViewActiveId, savedViewDirty,
  handleApplyView, handleDeleteView, handleClearFilters,
  savedViewCaptureCtx, activeGroupBy,
  VIEWS, setSidebarOpen, setSidebarInitialTab,
  schema, filterBarSchema, scopedEvents, locationLabel, assetsLabel, weekStartDay,
  showSearch,
  showViewSwitcher = true,
  showTimezonePicker, displayTimezone, onTimezoneChange,
}: CalendarToolbarProps) {
  const msgs = useMessages();
  const format = useDateFormat();
  // Voiding refs to unused props so TypeScript doesn't complain about the
  // legacy surface (these props are still accepted to keep the embedder
  // API stable; their content has moved to the LeftRail).
  void renderSavedViewsBar; void savedViews; void savedViewActiveId;
  void savedViewDirty; void handleApplyView; void handleDeleteView;
  void savedViewCaptureCtx; void activeGroupBy; void scopedEvents;
  void assetsLabel; void locationLabel; void captureSavedViewFields;
  void buildFilterSummary; void handleClearFilters; void schema;

  if (renderToolbar) {
    return <div className={styles['customToolbar']}>{renderToolbar(api)}</div>;
  }

  const dayWindowable = cal.view === 'schedule' || cal.view === 'base' || cal.view === 'assets';

  const viewSwitcher = showViewSwitcher && (
    <ViewSwitcher
      views={VIEWS}
      currentView={cal.view}
      onViewChange={(id) => cal.setView(id as typeof cal.view)}
    />
  );
  const dateNavigation = operationsView ? null : (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      <button type="button" className={styles['todayShortcut']} onClick={cal.goToToday}>{msgs.today}</button>
      <DatePickerDropdown
        currentDate={cal.currentDate}
        label={getDateLabel(cal.view, cal.currentDate, weekStartDay, format)}
        onDateChange={cal.setCurrentDate}
        onToday={cal.goToToday}
        onPrev={() => cal.navigate(-1)}
        onNext={() => cal.navigate(1)}
        prevShortcut="k ArrowLeft"
        nextShortcut="j ArrowRight"
      />
      {dayWindowable && <DayWindowPills value={cal.dayWindow} onChange={cal.setDayWindow} />}
      {fetchLoading && <span className={styles['loadingDot']} title={msgs.loading} aria-label={msgs.loadingEvents} role="status" />}
      {calendarTitle && (
        <span className={styles['calendarTitle']} style={{ fontSize: 11, opacity: 0.7 }}>{calendarTitle}</span>
      )}
    </div>
  );
  const actions = operationsView ? null : (
    <div className={styles['actions']}>
      {showTimezonePicker && onTimezoneChange && (
        <TimezonePicker
          {...(displayTimezone !== undefined ? { value: displayTimezone } : {})}
          onChange={onTimezoneChange}
        />
      )}
      {showSearch && (
        <SearchBar
          value={String(cal.filters?.['search'] ?? '')}
          onChange={(q) => cal.setFilter('search', q || null)}
        />
      )}
      {devMode && <span className={styles['devBadge']}>{msgs.devBadge}</span>}
      {(ownerCfg.isOwner || devMode) && (
        <button
          className={[styles['wandBtn'], editMode && styles['wandBtnActive']].filter(Boolean).join(' ')}
          onClick={() => { setEditMode((v: boolean) => !v); setInlineEditTarget(null); }}
          aria-label={editMode ? msgs.exitEditMode : msgs.enterEditModeDescription}
          title={editMode ? msgs.exitEditMode : msgs.customizeEvents}
        >
          <Sparkles size={15} aria-hidden="true" />
          {editMode && <span className={styles['wandBtnLabel']}>{msgs.done}</span>}
        </button>
      )}
    </div>
  );
  const customFilters = !operationsView && renderFilterBar && renderFilterBar({
    schema:          filterBarSchema,
    filters:         cal.filters,
    setFilter:       cal.setFilter,
    toggleFilter:    cal.toggleFilter,
    clearFilter:     cal.clearFilter,
    clearAllFilters: cal.clearFilters,
    activePills:     buildActiveFilterPills(cal.filters, filterBarSchema),
    items:           scopedEvents,
  });

  const menuItems = [
    ...(ownerCfg.isOwner ? [
      { label: msgs.settings,          sub: msgs.settingsMenuHint, onClick: () => ownerCfg.setConfigOpen(true) },
      { label: msgs.themes,            sub: msgs.themesHint,   onClick: () => ownerCfg.openConfigToTab('theme') },
      { label: msgs.advancedSettings, sub: msgs.advancedSettingsHint, onClick: () => ownerCfg.openConfigToTab('smartViews') },
    ] : []),
    { label: msgs.savedViews,        sub: msgs.savedViewsHint,      onClick: () => { setSidebarInitialTab('saved'); setSidebarOpen(true); } },
    { label: msgs.keyboardShortcuts, sub: msgs.keyboardShortcutsHint,               onClick: () => setHelpOpen(true) },
    { label: msgs.helpFeedback,                                          onClick: () => window.open('https://github.com/WorksCalendar/CalendarThatWorks/issues', '_blank', 'noopener') },
  ];

  const arrangedControls = toolbarSlot?.({
    dateNavigation,
    viewSwitcher,
    actions,
    primaryActions: primaryActions == null ? null : <div data-wc-actions-in-toolbar>{primaryActions}</div>,
    filters: operationsView ? null : (
      <>
        <button type="button" onClick={() => { setSidebarInitialTab('focus'); setSidebarOpen(true); }}>{msgs.filters}</button>
        {customFilters}
      </>
    ),
  }, api);

  return (
    <>
      <AppHeader
        leftSlot={toolbarSlot ? undefined : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: '1 1 auto' }}>
            {logoSrc && (
              <img
                src={logoSrc}
                alt={logoAlt ?? ''}
                className={styles['logo']}
                aria-hidden={!logoAlt ? 'true' : undefined}
              />
            )}
            {viewSwitcher}
          </div>
        )}
        centerSlot={toolbarSlot ? arrangedControls : dateNavigation}
        rightSlot={toolbarSlot ? undefined : actions}
        menuItems={menuItems}
      />
      {!toolbarSlot && customFilters}
    </>
  );
}
