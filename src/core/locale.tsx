/**
 * Locale plumbing for dates. The calendar shell provides the host's date-fns
 * locale (the `locale` prop); components format through `useDateFormat()` so
 * month/day names and AM/PM follow it. Numeric patterns (yyyy-MM-dd for form
 * values, CSV export) are unaffected by locale and stay machine-readable.
 */
import { createContext, useContext, useMemo } from 'react';
import { format as formatDate } from 'date-fns';
import type { Locale } from 'date-fns';

export const LocaleContext = createContext<Locale | undefined>(undefined);

export function useLocale(): Locale | undefined {
  return useContext(LocaleContext);
}

export type DateFormatter = (date: Date | number, pattern: string) => string;

/** date-fns `format` bound to a locale (English when undefined). */
export function formatterFor(locale: Locale | undefined): DateFormatter {
  return locale
    ? (date, pattern) => formatDate(date, pattern, { locale })
    : (date, pattern) => formatDate(date, pattern);
}

/** date-fns `format` bound to the calendar's locale. */
export function useDateFormat(): DateFormatter {
  const locale = useLocale();
  return useMemo(() => formatterFor(locale), [locale]);
}

/**
 * BCP 47 tag for Intl / toLocale* APIs. Defaults to 'en-US' so that, like
 * date-fns without a locale, an unconfigured calendar is English everywhere.
 */
export function useLocaleTag(): string {
  return useLocale()?.code ?? 'en-US';
}
