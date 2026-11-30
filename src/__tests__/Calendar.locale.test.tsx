// @vitest-environment happy-dom
/**
 * `locale` localizes the calendar's date text (month/day names); without it
 * the calendar stays English.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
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
