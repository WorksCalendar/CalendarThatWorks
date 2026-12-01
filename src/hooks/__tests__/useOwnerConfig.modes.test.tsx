// @vitest-environment happy-dom
/**
 * Owner config storage modes: uncontrolled + localStorage (default),
 * defaultConfig seeding, persistConfig={false}, and host-controlled `config`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';
import React from 'react';

import { useOwnerConfig } from '../useOwnerConfig';
import { WorksCalendar } from '../../WorksCalendar.tsx';
import type { OwnerConfig } from '../../WorksCalendar.types';

afterEach(() => localStorage.clear());

const stored = (id: string) => JSON.parse(localStorage.getItem(`wc-config-${id}`) ?? 'null');

describe('useOwnerConfig — uncontrolled', () => {
  it('loads and saves localStorage by default', () => {
    localStorage.setItem('wc-config-a', JSON.stringify({ title: 'Stored' }));
    const onConfigSave = vi.fn();
    const { result } = renderHook(() => useOwnerConfig({ calendarId: 'a', onConfigSave }));
    expect(result.current.config.title).toBe('Stored');
    act(() => result.current.updateConfig((c) => ({ ...c, title: 'Edited' })));
    expect(result.current.config.title).toBe('Edited');
    expect(stored('a').title).toBe('Edited');
    expect(onConfigSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'Edited' }));
  });

  it('seeds from defaultConfig when nothing is stored, filling in defaults', () => {
    const { result } = renderHook(() => useOwnerConfig({ calendarId: 'b', defaultConfig: { title: 'Seeded' } }));
    expect(result.current.config.title).toBe('Seeded');
    expect(result.current.config.display?.enabledViews).toBeDefined(); // from DEFAULT_CONFIG
  });

  it('prefers stored settings over defaultConfig', () => {
    localStorage.setItem('wc-config-c', JSON.stringify({ title: 'Stored' }));
    const { result } = renderHook(() => useOwnerConfig({ calendarId: 'c', defaultConfig: { title: 'Seeded' } }));
    expect(result.current.config.title).toBe('Stored');
  });

  it('persistConfig={false} keeps settings in memory only', () => {
    localStorage.setItem('wc-config-d', JSON.stringify({ title: 'Stored' }));
    const onConfigSave = vi.fn();
    const { result } = renderHook(() => useOwnerConfig({
      calendarId: 'd', persistConfig: false, defaultConfig: { title: 'Seeded' }, onConfigSave,
    }));
    expect(result.current.config.title).toBe('Seeded');
    act(() => result.current.updateConfig((c) => ({ ...c, title: 'Edited' })));
    expect(result.current.config.title).toBe('Edited');
    expect(stored('d').title).toBe('Stored');
    expect(onConfigSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'Edited' }));
  });
});

describe('useOwnerConfig — controlled', () => {
  it('uses the host config, filled with defaults, and ignores localStorage', () => {
    localStorage.setItem('wc-config-e', JSON.stringify({ title: 'Stored' }));
    const { result } = renderHook(() => useOwnerConfig({ calendarId: 'e', config: { title: 'Host' } }));
    expect(result.current.config.title).toBe('Host');
    expect(result.current.config.display?.enabledViews).toBeDefined();
  });

  it('reports edits without applying them or writing localStorage', () => {
    const onConfigSave = vi.fn();
    const hostConfig = { title: 'Host' };
    const { result } = renderHook(() => useOwnerConfig({ calendarId: 'f', config: hostConfig, onConfigSave }));
    act(() => result.current.updateConfig((c) => ({ ...c, title: 'Edited' })));
    expect(onConfigSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'Edited' }));
    expect(result.current.config.title).toBe('Host');
    expect(localStorage.getItem('wc-config-f')).toBeNull();
  });

  it('applies edits once the host passes the new config back', () => {
    function useHost() {
      const [config, setConfig] = React.useState<Partial<OwnerConfig>>({ title: 'Host' });
      return useOwnerConfig({ calendarId: 'g', config, onConfigSave: setConfig });
    }
    const { result } = renderHook(useHost);
    act(() => result.current.updateConfig((c) => ({ ...c, title: 'Edited' })));
    expect(result.current.config.title).toBe('Edited');
  });

  it('chains several functional updates made in the same tick', () => {
    const onConfigSave = vi.fn();
    const { result } = renderHook(() => useOwnerConfig({ calendarId: 'h', config: { title: 'A' }, onConfigSave }));
    act(() => {
      result.current.updateConfig((c) => ({ ...c, title: `${c.title}B` }));
      result.current.updateConfig((c) => ({ ...c, title: `${c.title}C` }));
    });
    expect(onConfigSave).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'ABC' }));
  });
});

describe('WorksCalendar with a host-controlled config', () => {
  it('shows the views the host config enables', () => {
    const { container } = render(
      <WorksCalendar calendarId="ctl" events={[]} config={{ display: { enabledViews: ['dispatch'] } }} />,
    );
    const tabs = [...container.querySelectorAll('[data-wc-view-button]')].map((b) => b.getAttribute('data-wc-view-button'));
    expect(tabs).toEqual(['month', 'week', 'dispatch']);
  });
});
