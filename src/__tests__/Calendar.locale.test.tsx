// @vitest-environment happy-dom
/**
 * `locale` localizes the calendar's date text (month/day names); without it
 * the calendar stays English.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';
import { format } from 'date-fns';
import { de, fr } from 'date-fns/locale';

import { Calendar } from '../Calendar.tsx';
import { formatterFor } from '../core/locale';

afterEach(() => localStorage.clear());

const monthTitle = (locale?: typeof fr) => format(new Date(), 'MMMM yyyy', locale ? { locale } : undefined);

describe('locale', () => {
  it('is English by default', () => {
    render(<Calendar calendarId="loc-en" events={[]} />);
    expect(screen.getAllByText(monthTitle()).length).toBeGreaterThan(0);
  });

  it('uses the given locale for month names in the toolbar', () => {
    render(<Calendar calendarId="loc-fr" events={[]} locale={fr} />);
    expect(screen.getAllByText(monthTitle(fr)).length).toBeGreaterThan(0);
    expect(screen.queryByText(monthTitle())).not.toBeInTheDocument();
  });

  it('localizes weekday headers in the month grid', () => {
    const { container } = render(<Calendar calendarId="loc-de" events={[]} locale={de} />);
    const monday = format(new Date(2026, 10, 30), 'EEE', { locale: de }); // a Monday
    expect(container.textContent).toContain(monday);
  });

  it('formatterFor leaves numeric patterns unchanged', () => {
    const d = new Date(2026, 4, 4, 9, 30);
    expect(formatterFor(de)(d, 'yyyy-MM-dd HH:mm')).toBe(formatterFor(undefined)(d, 'yyyy-MM-dd HH:mm'));
  });
});

describe('messages', () => {
  it('overrides interface text and view labels', () => {
    const { container } = render(
      <Calendar
        calendarId="msg-fr" events={[]} locale={fr}
        messages={{ today: "Aujourd'hui", viewLabels: { month: 'Mois', week: 'Semaine' } }}
      />,
    );
    // The Today shortcut is CSS-hidden at narrow widths, so match its text.
    expect(screen.getByText("Aujourd'hui")).toBeInTheDocument();
    const tabs = [...container.querySelectorAll('[data-wc-view-button]')].map((b) => b.textContent);
    expect(tabs.slice(0, 2)).toEqual(['Mois', 'Semaine']);
    // Untranslated keys fall back to English.
    expect(screen.getByRole('button', { name: 'Previous period' })).toBeInTheDocument();
  });

  it('labels the built-in export as CSV (it has produced CSV since 2.0.0)', () => {
    render(<Calendar calendarId="msg-export" events={[]} />);
    expect(screen.getByRole('button', { name: 'Export to CSV' })).toBeInTheDocument();
  });

  it('localizes the date picker month names', () => {
    render(<Calendar calendarId="msg-picker" events={[]} locale={de} />);
    // The picker trigger is labelled with the current period in the locale.
    fireEvent.click(screen.getByRole('button', { name: monthTitle(de) }));
    expect(screen.getByRole('button', { name: /^Mai/ })).toBeInTheDocument();
  });
});
