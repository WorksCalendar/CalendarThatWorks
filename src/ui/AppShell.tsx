import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { CalendarLayoutPreset } from '../WorksCalendar.types';
import cls from './AppShell.module.css';
import { useMessages } from '../core/messages';

export type AppShellProps = {
  header: ReactNode;
  main: ReactNode;
  leftRail?: ReactNode;
  rightPanel?: ReactNode;
  preset?: CalendarLayoutPreset;
  forceCompact?: boolean;
};

export function AppShell({ header, main, leftRail, rightPanel, preset = 'classic', forceCompact = false }: AppShellProps) {
  const msgs = useMessages();
  const [panelOpen, setPanelOpen] = useState(false);
  const panelId = useId();
  const panelTrigger = useRef<HTMLButtonElement>(null);

  const panelClose = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (panelOpen && panelClose.current?.getClientRects().length) panelClose.current.focus();
  }, [panelOpen]);

  function closePanel() {
    setPanelOpen(false);
    panelTrigger.current?.focus();
  }

  return (
    <div className={cls['shell']} data-wc-layout={preset} data-wc-compact={preset === 'compact' || forceCompact ? '' : undefined}>
      <div className={cls['headerBand']}>{header}</div>
      <div className={cls['body']}>
        <div className={cls['workspace']}>
          {(leftRail != null || rightPanel != null) && (
            <div className={cls['quickActions']}>
              {leftRail}
              {rightPanel != null && (
                <button
                  ref={panelTrigger}
                  className={cls['panelToggle']}
                  type="button"
                  aria-expanded={panelOpen}
                  aria-controls={panelId}
                  onClick={() => setPanelOpen(open => !open)}
                >
                  {panelOpen ? msgs.closeContext : msgs.context}
                </button>
              )}
            </div>
          )}
          <div className={cls['main']}>{main}</div>
        </div>
        {rightPanel != null && (
          <aside
            id={panelId}
            aria-label={msgs.calendarContext}
            className={cls['rightPanel']}
            data-open={panelOpen}
            onKeyDown={event => {
              if (event.key === 'Escape' && panelOpen && panelTrigger.current?.getClientRects().length) {
                event.stopPropagation();
                closePanel();
              }
            }}
          >
            <button ref={panelClose} className={cls['panelToggle']} type="button" onClick={closePanel}>{msgs.closeContextPanel}</button>
            {rightPanel}
          </aside>
        )}
      </div>
    </div>
  );
}
