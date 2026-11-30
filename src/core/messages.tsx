/**
 * Interface strings. English defaults; hosts override any subset with the
 * `messages` prop. Covers the calendar chrome (toolbar, menus, rails, date
 * picker, search) the five core views and the event hover card. The
 * settings panel, setup wizard and domain views are still English.
 */
import { createContext, useContext } from 'react';

export const DEFAULT_MESSAGES = {
  // ── Views (switcher labels, by view id) ──
  viewLabels: {
    month: 'Month', week: 'Week', day: 'Day', agenda: 'Agenda', schedule: 'Schedule',
    base: 'Base', assets: 'Assets', dispatch: 'Dispatch', planner: 'Planner', requests: 'Requests',
  } as Record<string, string>,

  // ── Toolbar & navigation ──
  today: 'Today',
  previousPeriod: 'Previous period',
  nextPeriod: 'Next period',
  pickMonth: 'Pick a month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  calendarNavigation: 'Calendar navigation',
  calendarView: 'Calendar view',
  openMainMenu: 'Open main menu',
  closeMainMenu: 'Close main menu',
  loading: 'Loading…',
  loadingEvents: 'Loading events',
  filters: 'Filters',
  searchEvents: 'Search events',
  clearSearch: 'Clear search',
  clear: 'Clear',
  devBadge: 'Dev',
  done: 'Done',
  enterEditMode: 'Enter edit mode',
  enterEditModeDescription: 'Enter edit mode — click events to customize them',
  exitEditMode: 'Exit edit mode',
  customizeEvents: 'Customize events',
  stopCustomizingEvents: 'Stop customizing events',

  // ── Menus & quick actions ──
  quickActions: 'Quick actions',
  addEvent: 'Add new event',
  addEventHint: 'Create a new event',
  addSchedule: 'Add schedule from template',
  addScheduleHint: 'Bulk-create events from a template',
  savedViews: 'Saved views',
  savedViewsHint: 'Manage your view library',
  focusFilters: 'Focus filters',
  focusFiltersHint: 'Narrow the calendar by region, base, role, or category',
  importIcs: 'Import .ics calendar',
  importIcsHint: 'Import events from a .ics file',
  exportCsv: 'Export to CSV',
  exportCsvHint: 'Download visible events as .csv',
  settings: 'Settings',
  settingsHint: 'Calendar configuration',
  settingsMenuHint: 'Calendar config, integrations',
  themes: 'Themes',
  themesHint: 'Switch palette / appearance',
  advancedSettings: 'Advanced settings',
  advancedSettingsHint: 'Smart views, fields, approvals',
  keyboardShortcuts: 'Keyboard shortcuts',
  keyboardShortcutsHint: 'Quick reference',
  helpFeedback: 'Help & feedback',

  // ── Panels ──
  calendarContext: 'Calendar context',
  context: 'Context',
  closeContext: 'Close context',
  closeContextPanel: 'Close context panel',
  crewOnShift: 'Crew on shift',

  // ── Views ──
  newEvent: 'New event',
  noEvents: 'No events',
  eventsOn: (date: string) => `Events on ${date}`,
  close: 'Close',
  closeDayEvents: 'Close expanded day events',
  notes: 'Notes',
  allDay: 'All day',
  allDayShort: 'all‑day',
  allDayEvents: 'All-day events',
  lifecycle: (state: string) => `lifecycle ${state}`,
  continuesFromPreviousWeek: 'continues from previous week',
  continuesNextWeek: 'continues next week',
  conflictsWithDraft: 'conflicts with current draft',
  fromSource: (title: string, source: string) => `${title} (from ${source})`,
  tentative: 'Tentative',
  cancelled: 'Cancelled',

  // ── Event hover card ──
  eventDetails: (title: string) => `Event details: ${title}`,
  editEvent: 'Edit event',
  edit: 'Edit',
  addNote: 'Add note',
  addNotePlaceholder: 'Add a note…',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  comments: 'Comments',
  addComment: 'Add comment',
  addCommentPlaceholder: 'Add a comment… (Enter to send)',
  sendComment: 'Send comment',
  send: 'Send',
};

export type CalendarMessages = typeof DEFAULT_MESSAGES;

/** What hosts pass: any subset, with `viewLabels` merged per view id. */
export type CalendarMessagesInput = Partial<Omit<CalendarMessages, 'viewLabels'>> & {
  viewLabels?: Record<string, string>;
};

export function resolveMessages(input: CalendarMessagesInput | undefined): CalendarMessages {
  if (!input) return DEFAULT_MESSAGES;
  return {
    ...DEFAULT_MESSAGES,
    ...input,
    viewLabels: { ...DEFAULT_MESSAGES.viewLabels, ...input.viewLabels },
  };
}

export const MessagesContext = createContext<CalendarMessages>(DEFAULT_MESSAGES);

export function useMessages(): CalendarMessages {
  return useContext(MessagesContext);
}
