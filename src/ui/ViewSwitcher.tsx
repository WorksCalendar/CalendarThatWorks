import { useEffect, useRef } from 'react';
import type { ViewDef } from '../core/calendarViewConfig';
import styles from './ViewSwitcher.module.css';
import { useMessages } from '../core/messages';

export interface ViewSwitcherProps {
  readonly views: readonly ViewDef[];
  readonly currentView: string;
  readonly onViewChange: (id: string) => void;
  /** Optional className for the outer container. */
  readonly className?: string;
}

export function ViewSwitcher({ views, currentView, onViewChange, className }: ViewSwitcherProps) {
  const msgs = useMessages();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  // Keep the active tab visible when the switcher is narrow enough to
  // scroll horizontally (narrow embeds). Done manually instead of via
  // scrollIntoView so the surrounding page scroll position isn't
  // perturbed when the active tab lives off-screen on first render.
  useEffect(() => {
    const c = containerRef.current;
    const b = activeRef.current;
    if (!c || !b) return;
    const target = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2;
    c.scrollLeft = Math.max(0, target);
  }, [currentView]);
  return (
    <div
      ref={containerRef}
      className={[styles['root'], className].filter(Boolean).join(' ')}
      role="group"
      aria-label={msgs.calendarView}
    >
      {views.map((v) => {
        const active = v.id === currentView;
        return (
          <button
            key={v.id}
            ref={active ? activeRef : undefined}
            type="button"
            onClick={() => onViewChange(v.id)}
            aria-pressed={active}
            title={v.hint ?? v.label}
            data-wc-view-button={v.id}
            className={styles['tab']}
          >
            {v.label}
          </button>
        );
      })}
    </div>
  );
}
