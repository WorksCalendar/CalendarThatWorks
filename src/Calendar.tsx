/**
 * Calendar — the calendar shell. Renders whichever views it is given
 * (see views/viewDefinition.ts). `WorksCalendar` is this shell with every
 * built-in view.
 */
import {
  useImperativeHandle, forwardRef, Suspense, useMemo, useRef, useState, useEffect,
} from 'react';
import type { ComponentProps, ComponentType, ForwardedRef } from 'react';

import type { WorksCalendarProps, CalendarApi, WorksCalendarEvent } from './WorksCalendar.types';
export type { WorksCalendarEvent, CalendarView, CalendarRole, ScheduleInstantiationLimits, CalendarApi, WorksCalendarProps, DispatchMissionCandidate, DispatchMissionReadiness, DispatchEvaluator } from './WorksCalendar.types';
import { DEFAULT_SCHEDULE_INSTANTIATION_LIMITS } from './core/calendarViewConfig';

import { useCalendarSetup }      from './hooks/useCalendarSetup';
import { useCalendarWorkspace }  from './hooks/useCalendarWorkspace';
import { useCalendarDataPipeline } from './hooks/useCalendarDataPipeline';
import { useCalendarMutations }  from './hooks/useCalendarMutations';
import { useModalState }         from './hooks/useModalState';
import { useTouchSwipe }         from './hooks/useTouchSwipe';
import { useKeyboardShortcuts }  from './hooks/useKeyboardShortcuts';
import { CalendarContext }       from './core/CalendarContext';
import { LocaleContext }         from './core/locale';
import { MessagesContext, resolveMessages } from './core/messages';
import type { CalendarContextValue } from './types/ui';
import { captureSavedViewFields } from './core/viewScope';
import { AppShell }              from './ui/AppShell';
import FilterGroupSidebar        from './ui/FilterGroupSidebar';
import MiniCalendar               from './ui/MiniCalendar';
import CalendarLegend             from './ui/CalendarLegend';
import BulkActionBar              from './ui/BulkActionBar';
import OfflineIndicator           from './ui/OfflineIndicator';
import { useBulkSelect }          from './hooks/useBulkSelect';
import { useReminders }           from './hooks/useReminders';
import CalendarModals            from './ui/CalendarModals';
import CalendarToolbar           from './ui/CalendarToolbar';
import CalendarViewGrid          from './ui/CalendarViewGrid';
import type { AssetTypeDef, RequirementTemplate } from './ui/SetupLanding';
import { CalendarLeftRail, CalendarRightPanel, hasRightPanelContent } from './ui/CalendarSideRails';
import { ViewSwitcher }                from './ui/ViewSwitcher';
import type { CalendarViewDefinition } from './views/viewDefinition';
import { coreViews } from './views/defs/core';
import SavedFlash                from './ui/SavedFlash';
import CalendarErrorBoundary     from './ui/CalendarErrorBoundary';

import styles from './WorksCalendar.module.css';
import './styles/family/index.css';

// Shared defaults for omitted array/object props. A literal `= []` default
// creates a new value every render, which invalidates every memo that
// depends on it.
const NO_EVENTS: NonNullable<WorksCalendarProps['events']> = [];
const NO_TEMPLATES: NonNullable<WorksCalendarProps['scheduleTemplates']> = [];
const NO_NOTES: NonNullable<WorksCalendarProps['notes']> = {};
const NO_EMPLOYEES: NonNullable<WorksCalendarProps['employees']> = [];

/**
 * Optional admin features a calendar component is built with. WorksCalendar
 * supplies both; Calendar supplies neither, so their code (and the aviation
 * presets behind the setup landing) stays out of its bundle.
 */
export interface CalendarFeatures {
  /** Guided first-run setup, shown when `showSetupLanding` is set. */
  SetupLanding?: ComponentType<ComponentProps<typeof import('./ui/SetupLanding').default>>;
  /** Approval-flow builder tab in the settings panel. */
  ApprovalFlowsTab?: ComponentType<{ calendarId: string }>;
}

interface CalendarImplProps extends WorksCalendarProps {
  views: readonly CalendarViewDefinition[];
  respectEnabledViews: boolean;
  features: CalendarFeatures;
}

const CalendarImpl = forwardRef<CalendarApi, CalendarImplProps>(function CalendarImpl(
  {
    // ── Views ──
    views: viewDefs,
    respectEnabledViews,
    features,

    // ── Data ──
    events:     rawEvents   = NO_EVENTS,
    fetchEvents,
    icalFeeds,
    icsSubscriptions,
    onImport,
    scheduleTemplates = NO_TEMPLATES,
    scheduleTemplateAdapter,
    scheduleInstantiationLimits = DEFAULT_SCHEDULE_INSTANTIATION_LIMITS,
    onScheduleTemplateAnalytics,

    // ── Identity ──
    calendarId              = 'default',

    // ── Owner ──
    onConfigSave,
    config: hostConfig,
    defaultConfig,
    persistConfig,
    locale,
    messages: messagesInput,

    // ── Dev mode ──
    devMode                 = false,

    // ── Layout density (responsive override) ──
    density,
    layoutPreset = 'classic',
    layoutSlots,

    // ── Notes ──
    notes       = NO_NOTES,
    onNoteSave,
    onNoteDelete,

    // ── Event callbacks ──
    onEventClick: onEventClickProp,
    onEventSave,
    onEventMove,
    onEventResize,
    onEventDelete,
    onEventGroupChange,
    onEventChange,
    onCommentAdd,
    onReminder,
    currentUserName,
    onDateSelect,
    onViewChange,
    enableApprovalFlowsTab = true,

    // ── Supabase realtime ──
    supabaseClient,
    supabaseTable,
    supabaseFilter,

    // ── Access control ──
    role        = 'admin',

    // ── Employees ──
    employees   = NO_EMPLOYEES,
    onEmployeeAdd,
    onEmployeeDelete,
    onEmployeeAction,
    onAvailabilitySave,
    onScheduleSave,

    // ── Validation ──
    blockedWindows,

    // ── Appearance ──
    timezone: timezoneProp,
    showTimezonePicker = false,
    onTimezoneChange,
    theme,
    colorRules,
    businessHours,

    // ── Custom rendering ──
    renderEvent,
    renderEventContent,
    renderHoverCard,
    renderToolbar,
    leftRailExtras,
    rightPanelExtras,
    renderFilterBar,
    renderSavedViewsBar,
    focusChips,
    dispatchMissions,
    dispatchEvaluator,
    onDispatchAssign,
    getRouteWaypoints,
    emptyState,

    // ── Filter schema ──
    filterSchema,
    cascadeConfig,

    // ── UI toggles ──
    showAddButton           = false,
    showSearch              = false,
    showMiniCalendar        = false,
    showCalendarLegend      = false,
    showOfflineIndicator    = false,
    showToolbar,
    showLeftRail,
    showRightPanel,
    showViewSwitcher,
    hideEventTemplates       = false,
    eventTemplates,
    eventResourceSuggestions,
    showSetupLanding        = false,

    // ── Initial view ──
    initialView,

    // ── Week start day ──
    weekStartDay: weekStartDayProp,

    // ── Grouping ──
    groupBy,
    sort,
    showAllGroups,

    // ── Assets view ──
    locationProvider,
    categoriesConfig,
    assets,
    strictAssetFiltering,
    assetRequestCategories,
    onConflictCheck: _onConflictCheck,
    onApprovalAction,
    renderAssetLocation,
    renderPoolLocation,
    renderAssetBadges,
    maintenanceRules,
    renderConflictBody: _renderConflictBody,

    // ── Resource pools ──
    pools: rawPools,
    onPoolsChange,

    // ── Branding ──
    logoSrc,
    logoAlt,
    backgroundImage,
  }: CalendarImplProps,
  ref: ForwardedRef<CalendarApi>,
) {
  const msgs = useMemo(() => resolveMessages(messagesInput), [messagesInput]);
  // Built-in views take their switcher label from `messages.viewLabels`
  // (custom views too, when the host lists their id there).
  const localizedViewDefs = useMemo(
    () => viewDefs.map((v) => {
      const label = msgs.viewLabels[v.id];
      return label && label !== v.label ? { ...v, label } : v;
    }),
    [viewDefs, msgs],
  );

  const {
    ownerCfg, weekStartDay, rootStyle, rawTheme,
    effectiveTheme, themeFamily, themeMode, calendarTitle,
    configuredEmployees, effectiveAssets, resolveResourceLabel,
    schema, cal, handleEmployeeAddInternal, handleEmployeeDeleteInternal,
  } = useCalendarSetup({
    calendarId, role, onConfigSave, devMode, weekStartDayProp,
    config: hostConfig, defaultConfig, persistConfig,
    theme, backgroundImage, filterSchema, employees, assets, initialView,
    onViewChange, onEmployeeAdd, onEmployeeDelete,
  });

  const {
    perms, eventOptions, savedViews,
    shouldShowSetup, handleSetupSkip, handleReopenSetup, handleSetupFinish,
    activeGroupBy, setActiveGroupBy, activeSort, setActiveSort,
    activeShowAllGroups, setActiveShowAllGroups, sidebarGroupLevels, handleSidebarGroupLevelsChange,
    sidebarOpen, setSidebarOpen, sidebarInitialTab, setSidebarInitialTab,
    handleScopeClick, handleSidebarFiltersChange,
    cascadeSelections, handleCascadeSelectionsChange,
    activeAssetsZoom, setActiveAssetsZoom, activeAssetsCollapsed, setActiveAssetsCollapsed,
    selectedBaseIds, setSelectedBaseIds, effectiveLocationProvider,
    savedViewActiveId, savedViewDirty, handleApplyView, handleClearFilters,
    handleDeleteView, handleSidebarSaveView,
  } = useCalendarWorkspace({
    calendarId, cal, schema, ownerCfg,
    cascadeConfig, groupBy, sort: sort ?? null, showAllGroups: !!showAllGroups,
    locationProvider, showSetupLanding, weekStartDay, role,
  });

  const { selectedIds: selectedEventIds, selectEvent, selectAll: selectAllEvents, clearSelection } = useBulkSelect();

  const mergedIcalFeeds = useMemo(() => {
    const subFeeds = (icsSubscriptions ?? []).map(url => ({ url }));
    return [...(icalFeeds ?? []), ...subFeeds];
  }, [icalFeeds, icsSubscriptions]);

  const {
    engine, undoManager, engineVer,
    expandedEvents, approvalRequestEvents,
    applyEngineOp, applyWithRecurringCheck, getSavedEventPayload,
    pendingAlert, setPendingAlert, recurringPrompt,
    announcerRef, fetchLoading, sourceStore, feedErrors, isFetchingFeeds,
    configuredBases, configuredRegions, profileLabels, locationLabel, assetsLabel,
    VIEWS, offeredViews, scopedEvents, categories, eventFormCats,
    resolvedAssetRequestCategories, canRequestAsset,
    resources, filterBarSchema, visibleEvents, onShiftIds,
  } = useCalendarDataPipeline({
    cal, ownerCfg, weekStartDay,
    rawEvents, fetchEvents, icalFeeds: mergedIcalFeeds, calendarId,
    supabaseClient, supabaseTable, supabaseFilter,
    rawPools, businessHours, blockedWindows, onPoolsChange,
    configuredEmployees, effectiveAssets, selectedBaseIds,
    assetRequestCategories, categoriesConfig, schema, activeSort, initialView,
    viewDefs: localizedViewDefs, respectEnabledViews,
  });

  const {
    selectedEvent, setSelectedEvent,
    formEvent, setFormEvent,
    conflictingEventIds, handleLiveConflicts,
    assetRequestOpen, setAssetRequestOpen,
    importOpen, setImportOpen,
    importMsg, setImportMsg,
    importFlash,
    scheduleOpen, setScheduleOpen,
    availabilityState, setAvailabilityState,
    scheduleEditorState, setScheduleEditorState,
    pillHoverTitle,
    editMode, setEditMode,
    helpOpen, setHelpOpen,
    inlineEditTarget, setInlineEditTarget,
    lastClickCoordsRef,
    editModeRef,
  } = useModalState();

  const rootRef = useRef<HTMLDivElement>(null);

  const [internalTimezone, setInternalTimezone] = useState<string | undefined>(timezoneProp);
  // Sync when the host changes the controlled prop (e.g. restoring a saved preference)
  useEffect(() => { setInternalTimezone(timezoneProp); }, [timezoneProp]);
  const timezone = internalTimezone;
  const handleTimezoneChange = (tz: string) => { setInternalTimezone(tz); onTimezoneChange?.(tz); };

  const {
    templateError, visibleScheduleTemplates, mergedScheduleTemplates,
    buildSchedulePreview, handleScheduleInstantiate,
    handleCreateScheduleTemplate, handleDeleteScheduleTemplate,
    emitEventSave: _emitEventSave, checkEventConflicts,
    handleEventSave, handleEventMove, handleEventResize,
    handleEventGroupChange, handleEventDelete, handleInlineSave, handleInlineDelete,
    handleEventClick, handleEditFromHoverCard, handleImport,
    handleShiftStatusChange, handleCoverageAssign, handleEmployeeAction,
    handleAvailabilitySave, handleScheduleEditorSave,
    hasAddButton, hasScheduleTemplates, hasImport, isEmpty,
    handleDateSelect, handleScheduleDateSelect, handlePoolDateSelect,
  } = useCalendarMutations({
    scheduleTemplates, scheduleInstantiationLimits, scheduleTemplateAdapter, onScheduleTemplateAnalytics,
    role, ownerCfg, businessHours, blockedWindows,
    applyEngineOp, applyWithRecurringCheck, getSavedEventPayload, engine, engineVer,
    expandedEvents, visibleEvents, undoManager, announcerRef, rootRef, sourceStore,
    onEventSave, onEventMove, onEventResize, onEventDelete, onEventGroupChange, onEventChange,
    onAvailabilitySave, onScheduleSave, onEmployeeAction,
    onEventClickProp, onDateSelect, onImport,
    configuredEmployees, devMode, showAddButton, perms,
    inlineEditTarget, setFormEvent, setInlineEditTarget, setSelectedEvent,
    editModeRef, lastClickCoordsRef, importFlash, setImportOpen, setImportMsg,
    setAvailabilityState, setScheduleEditorState, setScheduleOpen,
  });

  // Use expandedEvents (pre-filter) so reminders fire even when the event is
  // currently hidden by an active filter condition.
  useReminders(expandedEvents, onReminder);

  const api = useMemo((): CalendarApi => ({
    navigateTo:       (date)  => cal.setCurrentDate(date),
    setView:          (v)     => cal.setView(v),
    goToToday:        ()      => cal.goToToday(),
    openEvent:        (id)    => { const ev = expandedEvents.find(e => e.id === id); if (ev) setSelectedEvent(ev); },
    getVisibleEvents: ()      => visibleEvents as unknown as WorksCalendarEvent[],
    clearFilters:     ()      => cal.clearFilters(),
    addEvent:         (d = {}) => setFormEvent(d),
    undo:             ()      => undoManager.undo(),
    redo:             ()      => undoManager.redo(),
    get canUndo()             { return undoManager.canUndo; },
    get canRedo()             { return undoManager.canRedo; },
    printView:        ()      => window.print(),
    get selectedEventIds()  { return selectedEventIds; },
    selectEvent,
    selectAll:        ()      => selectAllEvents(visibleEvents),
    clearSelection,
  }), [cal, expandedEvents, visibleEvents, undoManager, setSelectedEvent, setFormEvent, selectedEventIds, selectEvent, selectAllEvents, clearSelection]);

  useImperativeHandle(ref, () => api, [api]);

  const ctxValue = useMemo((): CalendarContextValue => ({
    renderEvent: renderEvent as CalendarContextValue['renderEvent'],
    renderEventContent,
    renderHoverCard: renderHoverCard as CalendarContextValue['renderHoverCard'],
    colorRules, businessHours, emptyState, permissions: perms, editMode, conflictingEventIds,
    ...(timezone !== undefined ? { displayTimezone: timezone } : {}),
  }), [renderEvent, renderEventContent, renderHoverCard, colorRules, businessHours, emptyState, perms, editMode, conflictingEventIds, timezone]);

  const swipeAreaRef = useRef<HTMLDivElement | null>(null);
  useTouchSwipe({
    targetRef: swipeAreaRef,
    // Per-view opt-in: horizontally scrolling views (timelines) leave it off
    // so a swipe doesn't fight the scroll container.
    enabled: VIEWS.some((v) => v.id === cal.view && v.swipeNavigation === true),
    onSwipeLeft: () => cal.navigate(1),
    onSwipeRight: () => cal.navigate(-1),
  });
  useKeyboardShortcuts({ setView: cal.setView, navigate: cal.navigate, goToToday: cal.goToToday, openHelp: () => setHelpOpen(true) });

  const sharedViewProps = {
    currentDate: cal.currentDate, events: visibleEvents,
    onEventClick: handleEventClick, onEventMove: handleEventMove,
    onEventResize: handleEventResize, onEventGroupChange: handleEventGroupChange,
    onDateSelect: handleDateSelect, config: ownerCfg.config, weekStartDay,
    pillHoverTitle, groupBy: activeGroupBy, sort: activeSort, showAllGroups: activeShowAllGroups,
  };

  const savedViewCaptureCtx = {
    groupBy: activeGroupBy, sort: activeSort, showAllGroups: activeShowAllGroups,
    zoomLevel: activeAssetsZoom, collapsedGroups: activeAssetsCollapsed, selectedBaseIds,
  };

  const SetupLanding = features.SetupLanding;
  if (shouldShowSetup && SetupLanding) {
    return (
      <CalendarErrorBoundary>
        <div className={styles['root']} data-wc-theme={effectiveTheme} data-wc-theme-family={themeFamily} data-wc-theme-mode={themeMode} data-wc-density={density ?? undefined} data-testid="works-calendar-setup" style={rootStyle}>
          <Suspense fallback={null}>
            <SetupLanding
              onSkip={handleSetupSkip}
              onFinish={handleSetupFinish}
              initialName={ownerCfg.config?.['title']}
              initialTheme={ownerCfg.config?.['setup']?.preferredTheme ?? rawTheme}
              initialAssetTypes={ownerCfg.config?.['assetTypes'] as AssetTypeDef[]}
              initialRequirementTemplates={ownerCfg.config?.['requirementTemplates'] as Record<string, RequirementTemplate>}
            />
          </Suspense>
        </div>
      </CalendarErrorBoundary>
    );
  }

  return (
    <CalendarErrorBoundary>
      <LocaleContext.Provider value={locale}>
      <MessagesContext.Provider value={msgs}>
      <CalendarContext.Provider value={ctxValue}>
        <div ref={rootRef} className={styles['root']} data-wc-theme={effectiveTheme} data-wc-theme-family={themeFamily} data-wc-theme-mode={themeMode} data-wc-density={density ?? undefined} data-testid="works-calendar" data-wc-edit-mode={editMode ? '' : undefined} data-print-root="" style={rootStyle}>
          {devMode && (
            <div role="alert" style={{ background: '#fef08a', color: '#713f12', fontWeight: 600, fontSize: 12, padding: '4px 12px', textAlign: 'center', zIndex: 9999 }}>
              ⚠ DEV MODE — all users have admin access. Do not use in production.
            </div>
          )}
          {showOfflineIndicator && <OfflineIndicator />}
          <div className={styles['transientToast']} aria-hidden={!importFlash.flash}>
            <SavedFlash visible={importFlash.flash} label={importMsg} />
          </div>
          {(() => {
          const currentViewDef = VIEWS.find((v) => v.id === cal.view);
          const viewOwnsChrome = currentViewDef?.ownsChrome === true;
          // Chrome visibility: explicit show* prop wins, else the persisted
          // display.chrome setting, else true (full chrome — historical default).
          const chromeCfg = (ownerCfg.config?.['display'] as { chrome?: Record<string, unknown> } | undefined)?.chrome;
          const resolveChrome = (prop: boolean | undefined, key: string): boolean =>
            prop ?? (typeof chromeCfg?.[key] === 'boolean' ? (chromeCfg[key] as boolean) : true);
          const chromeLeftRail     = resolveChrome(showLeftRail, 'leftRail');
          const chromeRightPanel   = resolveChrome(showRightPanel, 'rightPanel');
          const chromeToolbar      = resolveChrome(showToolbar, 'toolbar');
          const chromeViewSwitcher = resolveChrome(showViewSwitcher, 'viewSwitcher');
          const showSharedNavigation = chromeToolbar && (!viewOwnsChrome || !renderToolbar);
          const viewSwitcherForView = viewOwnsChrome && !showSharedNavigation && chromeViewSwitcher ? (
            <ViewSwitcher views={VIEWS} currentView={cal.view} onViewChange={(id) => cal.setView(id as typeof cal.view)} />
          ) : null;
          const showWorkspaceRails = !viewOwnsChrome || layoutPreset === 'operations';
          const primaryActions = showWorkspaceRails && chromeLeftRail ? (
            <CalendarLeftRail
              ownerCfg={ownerCfg}
              leftRailExtras={leftRailExtras}
              setSidebarInitialTab={setSidebarInitialTab}
              setSidebarOpen={setSidebarOpen}
              hasAddButton={hasAddButton}
              hasScheduleTemplates={hasScheduleTemplates}
              hasImport={hasImport}
              visibleEvents={visibleEvents}
              onAddEvent={() => setFormEvent({})}
              onAddSchedule={() => {
                setScheduleOpen(true);
                onScheduleTemplateAnalytics?.({
                  event: 'schedule_dialog_opened',
                  at: new Date().toISOString(),
                  templateCount: visibleScheduleTemplates.length,
                });
              }}
              onOpenImport={() => setImportOpen(true)}
              editMode={editMode}
              onToggleEditMode={() => { setEditMode((v) => !v); setInlineEditTarget(null); }}
            />
          ) : null;
          const sidePanel = showWorkspaceRails && chromeRightPanel && hasRightPanelContent(configuredEmployees, rightPanelExtras) ? (
            <CalendarRightPanel configuredEmployees={configuredEmployees} onShiftIds={onShiftIds} rightPanelExtras={rightPanelExtras} />
          ) : null;
          const quickActions = showWorkspaceRails && chromeLeftRail && layoutSlots?.primaryActions
            ? layoutSlots.primaryActions(primaryActions, api)
            : primaryActions;
          const actionsInToolbar = showSharedNavigation && !renderToolbar
            && layoutSlots?.toolbar && layoutSlots.placePrimaryActionsInToolbar;
          return (
          <AppShell
            preset={layoutPreset}
            forceCompact={density === 'compact'}
            leftRail={actionsInToolbar ? null : quickActions}
            rightPanel={showWorkspaceRails && chromeRightPanel && layoutSlots?.sidePanel
              ? layoutSlots.sidePanel(sidePanel, api) : sidePanel}
            header={!showSharedNavigation ? null :
              <CalendarToolbar cal={cal} ownerCfg={ownerCfg} api={api}
                operationsView={viewOwnsChrome}
                toolbarSlot={layoutSlots?.toolbar}
                primaryActions={actionsInToolbar ? quickActions : null}
                showViewSwitcher={chromeViewSwitcher}
                renderToolbar={renderToolbar} renderSavedViewsBar={renderSavedViewsBar} renderFilterBar={renderFilterBar}
                focusChips={focusChips} logoSrc={logoSrc} logoAlt={logoAlt}
                devMode={devMode} calendarTitle={calendarTitle} fetchLoading={fetchLoading}
                editMode={editMode} setEditMode={setEditMode} setInlineEditTarget={setInlineEditTarget}
                setHelpOpen={setHelpOpen}
                savedViews={savedViews} savedViewActiveId={savedViewActiveId} savedViewDirty={savedViewDirty}
                handleApplyView={handleApplyView} handleDeleteView={handleDeleteView} handleClearFilters={handleClearFilters}
                savedViewCaptureCtx={savedViewCaptureCtx} activeGroupBy={activeGroupBy}
                VIEWS={VIEWS} setSidebarOpen={setSidebarOpen} setSidebarInitialTab={setSidebarInitialTab}
                handleScopeClick={handleScopeClick} schema={schema} filterBarSchema={filterBarSchema}
                scopedEvents={scopedEvents} locationLabel={locationLabel} assetsLabel={assetsLabel} weekStartDay={weekStartDay}
                hasAddButton={hasAddButton} hideEventTemplates={hideEventTemplates} showSearch={showSearch}
                {...(eventTemplates !== undefined ? { eventTemplates } : {})}
                {...(showTimezonePicker ? {
                  showTimezonePicker: true as const,
                  onTimezoneChange: handleTimezoneChange,
                  ...(timezone !== undefined ? { displayTimezone: timezone } : {}),
                } : {})}
              />
            }
            main={<>
              <CalendarViewGrid cal={cal} ownerCfg={ownerCfg} perms={perms} schema={schema} filterBarSchema={filterBarSchema}
                viewOwnsChrome={viewOwnsChrome} viewSwitcher={viewSwitcherForView} viewDefs={VIEWS}
                sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} sidebarGroupLevels={sidebarGroupLevels}
                hasAddButton={hasAddButton} hasScheduleTemplates={hasScheduleTemplates} hasImport={hasImport}
                profileLabels={profileLabels} visibleScheduleTemplates={visibleScheduleTemplates} onScheduleTemplateAnalytics={onScheduleTemplateAnalytics}
                visibleEvents={visibleEvents} expandedEvents={expandedEvents} approvalRequestEvents={approvalRequestEvents}
                isEmpty={isEmpty} emptyState={emptyState} sharedViewProps={sharedViewProps}
                swipeAreaRef={swipeAreaRef} lastClickCoordsRef={lastClickCoordsRef} editMode={editMode}
                activeGroupBy={activeGroupBy} activeSort={activeSort} activeShowAllGroups={activeShowAllGroups}
                configuredEmployees={configuredEmployees} effectiveAssets={effectiveAssets}
                configuredBases={configuredBases} configuredRegions={configuredRegions}
                locationLabel={locationLabel} assetsLabel={assetsLabel}
                selectedBaseIds={selectedBaseIds} setSelectedBaseIds={setSelectedBaseIds}
                categoriesConfig={categoriesConfig} rawPools={rawPools}
                strictAssetFiltering={strictAssetFiltering} resolveResourceLabel={resolveResourceLabel}
                activeAssetsZoom={activeAssetsZoom} setActiveAssetsZoom={setActiveAssetsZoom}
                activeAssetsCollapsed={activeAssetsCollapsed} setActiveAssetsCollapsed={setActiveAssetsCollapsed}
                effectiveLocationProvider={effectiveLocationProvider}
                renderAssetLocation={renderAssetLocation} renderPoolLocation={renderPoolLocation} renderAssetBadges={renderAssetBadges}
                dispatchMissions={dispatchMissions} dispatchEvaluator={dispatchEvaluator}
                onDispatchAssign={onDispatchAssign} onApprovalAction={onApprovalAction} canRequestAsset={canRequestAsset}
                getRouteWaypoints={getRouteWaypoints}
                setFormEvent={setFormEvent} setScheduleOpen={setScheduleOpen} setImportOpen={setImportOpen}
                setAssetRequestOpen={setAssetRequestOpen} setActiveGroupBy={setActiveGroupBy}
                handleClearFilters={handleClearFilters} handleScheduleDateSelect={handleScheduleDateSelect}
                handlePoolDateSelect={handlePoolDateSelect} handleEmployeeAddInternal={handleEmployeeAddInternal}
                handleEmployeeDeleteInternal={handleEmployeeDeleteInternal}
                handleShiftStatusChange={handleShiftStatusChange} handleCoverageAssign={handleCoverageAssign}
                handleEmployeeAction={handleEmployeeAction} handleEventClick={handleEventClick}
              />
              {selectedEventIds.size > 0 && (
                <BulkActionBar
                  count={selectedEventIds.size}
                  totalCount={visibleEvents.length}
                  onSelectAll={() => selectAllEvents(visibleEvents)}
                  onDelete={() => {
                    // Recurring events require a scope-confirmation dialog
                    // (applyWithRecurringCheck stores a single prompt at a time),
                    // so batching them overwrites earlier prompts. Only bulk-delete
                    // non-recurring events; recurring ones must be deleted individually.
                    const eventById = new Map(expandedEvents.map(e => [e.id, e]));
                    for (const id of selectedEventIds) {
                      const ev = eventById.get(id);
                      if (!ev || ev._recurring || ev.rrule) continue;
                      handleEventDelete(id);
                    }
                    clearSelection();
                  }}
                  onClear={clearSelection}
                />
              )}
            </>}
          />
          );
          })()}

          <FilterGroupSidebar
            open={sidebarOpen}
            initialTab={sidebarInitialTab}
            onClose={() => setSidebarOpen(false)}
            groupLevels={sidebarGroupLevels}
            onGroupLevelsChange={handleSidebarGroupLevelsChange}
            sort={activeSort ?? []}
            onSortChange={(next) => setActiveSort(next.length > 0 ? next : null)}
            showAllGroups={activeShowAllGroups}
            onShowAllGroupsChange={setActiveShowAllGroups}
            {...(cascadeConfig ? { cascadeConfig } : {})}
            cascadeSelections={cascadeSelections}
            onCascadeSelectionsChange={handleCascadeSelectionsChange}
            schema={filterBarSchema}
            items={scopedEvents}
            onFiltersChange={handleSidebarFiltersChange}
            views={savedViews.views}
            activeViewId={savedViewActiveId}
            isViewDirty={savedViewDirty}
            onApplyView={handleApplyView}
            onSaveView={handleSidebarSaveView}
            onResaveView={(id) => savedViews.resaveView(id, cal.filters, cal.view, activeGroupBy, captureSavedViewFields(cal.view, savedViewCaptureCtx))}
            onUpdateView={savedViews.updateView}
            onDeleteView={handleDeleteView}
            onToggleViewVisibility={savedViews.toggleStripVisibility}
            locationLabel={locationLabel}
            assetsLabel={assetsLabel}
            {...(showMiniCalendar ? {
              headerSlot: (
                <MiniCalendar
                  currentDate={cal.currentDate}
                  onDateSelect={(d) => { cal.setCurrentDate(d); }}
                  weekStartDay={weekStartDay}
                  eventDates={visibleEvents.map(e => e.start instanceof Date ? e.start : new Date(e.start))}
                />
              ),
            } : {})}
            {...(showCalendarLegend ? {
              footerSlot: (
                <CalendarLegend
                  sources={sourceStore.sources
                    .filter(s => s.label && s.color)
                    .map(s => {
                      const count = visibleEvents.filter(e => (e as { _sourceId?: string })._sourceId === s.id).length;
                      return {
                        id: s.id,
                        label: s.label ?? '',
                        color: s.color ?? '#3b82f6',
                        enabled: s.enabled ?? true,
                        ...(count > 0 ? { eventCount: count } : {}),
                      };
                    })}
                  onToggle={sourceStore.toggleSource}
                  onColorChange={(id, color) => sourceStore.updateSource(id, { color })}
                />
              ),
            } : {})}
          />

          <CalendarModals
            availableViews={offeredViews}
            viewTogglesEnabled={respectEnabledViews}
            enableApprovalFlowsTab={enableApprovalFlowsTab}
            approvalFlowsTab={features.ApprovalFlowsTab}
            selectedEvent={selectedEvent}
            setSelectedEvent={setSelectedEvent}
            renderHoverCard={renderHoverCard}
            ownerConfig={ownerCfg.config}
            notes={notes}
            onNoteSave={onNoteSave}
            onNoteDelete={onNoteDelete}
            canEditEvent={perms.canEditEvent}
            handleEditFromHoverCard={handleEditFromHoverCard}
            resolveResourceLabel={resolveResourceLabel}
            formEvent={formEvent}
            setFormEvent={setFormEvent}
            canAddEvent={perms.canAddEvent}
            eventFormCats={eventFormCats}
            eventOptions={eventOptions}
            handleEventSave={handleEventSave}
            handleEventDelete={handleEventDelete}
            onEventDelete={onEventDelete}
            canDeleteEvent={perms.canDeleteEvent}
            permissions={perms}
            canManageOptions={perms.canManageOptions}
            maintenanceRules={maintenanceRules}
            checkEventConflicts={checkEventConflicts}
            handleLiveConflicts={handleLiveConflicts}
            resolvedAssetRequestCategories={resolvedAssetRequestCategories}
            rawPools={rawPools ?? []}
            hideEventTemplates={hideEventTemplates}
            eventResourceSuggestions={eventResourceSuggestions}
            assetRequestOpen={assetRequestOpen}
            setAssetRequestOpen={setAssetRequestOpen}
            canRequestAsset={canRequestAsset}
            effectiveAssets={effectiveAssets}
            currentDate={cal.currentDate}
            requirementTemplates={ownerCfg.config?.['requirementTemplates']}
            availabilityState={availabilityState}
            setAvailabilityState={setAvailabilityState}
            handleAvailabilitySave={handleAvailabilitySave}
            scheduleEditorState={scheduleEditorState}
            setScheduleEditorState={setScheduleEditorState}
            onCallCategory={ownerCfg.config?.['onCallCategory'] ?? 'on-call'}
            handleScheduleEditorSave={handleScheduleEditorSave}
            importOpen={importOpen}
            setImportOpen={setImportOpen}
            handleImport={handleImport as (imported: unknown, meta: unknown) => void}
            scheduleOpen={scheduleOpen}
            setScheduleOpen={setScheduleOpen}
            visibleScheduleTemplates={visibleScheduleTemplates}
            buildSchedulePreview={buildSchedulePreview}
            handleScheduleInstantiate={handleScheduleInstantiate}
            recurringPrompt={recurringPrompt}
            pendingAlert={pendingAlert}
            setPendingAlert={setPendingAlert}
            configOpen={ownerCfg.configOpen}
            calendarId={calendarId}
            categories={categories}
            resources={resources}
            schema={schema}
            expandedEvents={expandedEvents}
            configInitialTab={ownerCfg.configInitialTab ?? undefined}
            smartViewEditId={ownerCfg.smartViewEditId ?? undefined}
            updateConfig={ownerCfg.updateConfig}
            closeConfig={ownerCfg.closeConfig}
            showSetupLanding={!!showSetupLanding}
            handleReopenSetup={handleReopenSetup}
            savedViews={savedViews}
            handleDeleteView={handleDeleteView}
            isOwner={ownerCfg.isOwner}
            openConfigToTab={ownerCfg.openConfigToTab}
            sourceStore={sourceStore}
            feedErrors={feedErrors}
            isFetchingFeeds={isFetchingFeeds}
            mergedScheduleTemplates={mergedScheduleTemplates}
            handleCreateScheduleTemplate={handleCreateScheduleTemplate}
            handleDeleteScheduleTemplate={handleDeleteScheduleTemplate}
            templateError={templateError}
            onEmployeeAdd={handleEmployeeAddInternal}
            onEmployeeDelete={handleEmployeeDeleteInternal}
            canManagePeople={perms.canManagePeople}
            helpOpen={helpOpen}
            setHelpOpen={setHelpOpen}
            assetsLabel={assetsLabel}
            announcerRef={announcerRef}
            inlineEditTarget={inlineEditTarget}
            setInlineEditTarget={setInlineEditTarget}
            handleInlineSave={handleInlineSave}
            handleInlineDelete={handleInlineDelete}
            onCommentAdd={onCommentAdd}
            currentUserName={currentUserName}
          />
        </div>
      </CalendarContext.Provider>
      </MessagesContext.Provider>
      </LocaleContext.Provider>
    </CalendarErrorBoundary>
  );
});

/**
 * Builds a calendar component around a default set of views.
 *
 * The returned component is SSR-safe: during server rendering and the first
 * client render (before hydration completes) it returns a static placeholder,
 * so frameworks (Next.js, Remix) don't hit a hydration mismatch between the
 * empty SSR output and the localStorage-backed client state.
 */
export function createCalendarComponent(
  defaultViews: readonly CalendarViewDefinition[],
  respectEnabledViews: boolean,
  displayName: string,
  features: CalendarFeatures = {},
) {
  const Component = forwardRef<CalendarApi, WorksCalendarProps>(function CalendarComponent(props, ref) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);
    if (!mounted) {
      return (
        <div
          className="works-calendar works-calendar--ssr-placeholder"
          role="presentation"
          aria-hidden="true"
          style={{ minHeight: 480 }}
        />
      );
    }
    return (
      <CalendarImpl
        {...props}
        views={props.views ?? defaultViews}
        respectEnabledViews={respectEnabledViews}
        features={features}
        ref={ref}
      />
    );
  });
  Component.displayName = displayName;
  return Component;
}

/**
 * The calendar with the general-purpose views (Month, Week, Day, Agenda,
 * Schedule) by default. Pass `views` to choose your own — including domain
 * views from `works-calendar/resources`, `/dispatch` and `/workflow`, or
 * your own view definitions.
 */
export const Calendar = createCalendarComponent(coreViews, false, 'Calendar');
