// @vitest-environment happy-dom
/**
 * ConfigPanel Display tab follows the calendar's real views: the default-view
 * picker lists them (custom ones included), and the visibility toggles only
 * appear where owners can hide views (WorksCalendar).
 */
import { render, screen, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom';

import ConfigPanel from '../ConfigPanel';
import { DEFAULT_CONFIG } from '../../core/configSchema';
import type { ConfigPanelProps } from '../../types/ui';

function mount(props: Partial<ConfigPanelProps> = {}) {
  return render(
    <ConfigPanel
      config={DEFAULT_CONFIG}
      schema={[]}
      items={[]}
      categories={[]}
      resources={[]}
      onUpdate={vi.fn()}
      onClose={vi.fn()}
      savedViews={[]}
      onUpdateView={vi.fn()}
      onDeleteView={vi.fn()}
      initialTab="display"
      {...props}
    />,
  );
}

const defaultViewOptions = () =>
  within(screen.getByRole('combobox', { name: /Default view/ })).getAllByRole('option').map((o) => o.textContent);

// The view toggles are the switches directly under the "Visible tabs" heading.
const toggleLabels = () => {
  const heading = screen.getByText('Visible tabs');
  const labels: string[] = [];
  for (let el = heading.nextElementSibling; el; el = el.nextElementSibling) {
    if (el.tagName !== 'LABEL') continue;
    if (!el.querySelector('input[type="checkbox"]')) break;
    labels.push(el.textContent?.trim() ?? '');
  }
  return labels;
};

describe('ConfigPanel Display tab — views', () => {
  it('without availableViews keeps the built-in picker and toggles', () => {
    mount();
    expect(defaultViewOptions()).toEqual(['Month', 'Week', 'Day', 'Agenda', 'Schedule', 'Base', 'Assets', 'Dispatch']);
    expect(screen.getByText('Visible tabs')).toBeInTheDocument();
    expect(toggleLabels()).toContain('Planner (resource allocation)');
  });

  it("lists the calendar's own views, custom ones included", () => {
    mount({
      availableViews: [
        { id: 'month', label: 'Month', alwaysOn: true },
        { id: 'list', label: 'List' },
      ],
      viewTogglesEnabled: false,
    });
    expect(defaultViewOptions()).toEqual(['Month', 'List']);
  });

  it('hides the visibility toggles when the host chooses the views (Calendar)', () => {
    mount({ availableViews: [{ id: 'month', label: 'Month' }, { id: 'list', label: 'List' }], viewTogglesEnabled: false });
    expect(screen.queryByText('Visible tabs')).not.toBeInTheDocument();
  });

  it('offers a toggle for every view that is not always on (WorksCalendar)', () => {
    mount({
      availableViews: [
        { id: 'month', label: 'Month', alwaysOn: true },
        { id: 'week', label: 'Week', alwaysOn: true },
        { id: 'requests', label: 'Requests' },
        { id: 'list', label: 'List' },
      ],
      viewTogglesEnabled: true,
    });
    const toggles = toggleLabels();
    expect(toggles).toEqual(expect.arrayContaining(['Requests (approval queue)', 'List']));
    expect(toggles).not.toContain('Month');
  });
});
