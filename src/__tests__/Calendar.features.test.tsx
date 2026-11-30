// @vitest-environment happy-dom
/**
 * Optional admin features: WorksCalendar ships the approval-flow builder tab
 * and the guided setup landing; Calendar ships neither.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';

import ConfigPanel from '../ui/ConfigPanel';
import { DEFAULT_CONFIG } from '../core/configSchema';
import { Calendar } from '../Calendar.tsx';
import { WorksCalendar } from '../WorksCalendar.tsx';
import type { ConfigPanelProps } from '../types/ui';

afterEach(() => {
  localStorage.clear();
});

const FakeFlows = ({ calendarId }: { calendarId: string }) => <div>flows for {calendarId}</div>;

function mountPanel(props: Partial<ConfigPanelProps>) {
  return render(
    <ConfigPanel
      config={DEFAULT_CONFIG} schema={[]} items={[]} categories={[]} resources={[]}
      onUpdate={vi.fn()} onClose={vi.fn()} savedViews={[]} onUpdateView={vi.fn()} onDeleteView={vi.fn()}
      initialTab="approvalFlows"
      {...props}
    />,
  );
}

describe('ConfigPanel approval flows tab', () => {
  it('renders the supplied tab component', async () => {
    mountPanel({ approvalFlowsTab: FakeFlows, calendarId: 'c1' });
    expect(await screen.findByText('flows for c1')).toBeInTheDocument();
  });

  it('has no Approval Flows tab when no component is supplied', () => {
    mountPanel({});
    expect(screen.queryByRole('tab', { name: 'Approval Flows' })).not.toBeInTheDocument();
    expect(screen.queryByText(/flows for/)).not.toBeInTheDocument();
  });

  it('hides the tab when enableApprovalFlowsTab is false', () => {
    mountPanel({ approvalFlowsTab: FakeFlows, enableApprovalFlowsTab: false });
    expect(screen.queryByRole('tab', { name: 'Approval Flows' })).not.toBeInTheDocument();
    expect(screen.queryByText(/flows for/)).not.toBeInTheDocument();
  });
});

/** Open settings and expand the Workflows section, where Approval Flows lives. */
async function openWorkflowSettings() {
  fireEvent.click(await screen.findByRole('button', { name: 'Settings' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Workflows' }));
  // The section's other tabs are always present; wait for them.
  await screen.findByRole('tab', { name: 'Conflicts' });
}

describe('enableApprovalFlowsTab reaches the settings panel', () => {
  it('WorksCalendar shows the Approval Flows tab by default', async () => {
    render(<WorksCalendar calendarId="feat-wc" events={[]} devMode />);
    await openWorkflowSettings();
    expect(screen.getByRole('tab', { name: 'Approval Flows' })).toBeInTheDocument();
  });

  it('WorksCalendar hides it when enableApprovalFlowsTab={false}', async () => {
    render(<WorksCalendar calendarId="feat-wc-off" events={[]} devMode enableApprovalFlowsTab={false} />);
    await openWorkflowSettings();
    expect(screen.queryByRole('tab', { name: 'Approval Flows' })).not.toBeInTheDocument();
  });

  it('Calendar has no Approval Flows tab', async () => {
    render(<Calendar calendarId="feat-cal" events={[]} devMode />);
    await openWorkflowSettings();
    expect(screen.queryByRole('tab', { name: 'Approval Flows' })).not.toBeInTheDocument();
  });
});

describe('setup landing', () => {
  it('WorksCalendar shows it when showSetupLanding is set', () => {
    render(<WorksCalendar calendarId="feat-setup" events={[]} showSetupLanding />);
    expect(screen.getByTestId('works-calendar-setup')).toBeInTheDocument();
  });

  it('Calendar renders the calendar instead', () => {
    render(<Calendar calendarId="feat-setup-cal" events={[]} showSetupLanding />);
    expect(screen.queryByTestId('works-calendar-setup')).not.toBeInTheDocument();
    expect(screen.getByTestId('works-calendar')).toBeInTheDocument();
  });
});
