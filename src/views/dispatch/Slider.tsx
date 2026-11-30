/**
 * Single-thumb range slider used by TimeSlider. A native
 * `<input type="range">` — keyboard, touch and screen-reader support
 * come from the browser. Keeps the array-valued `value` / `onValueChange`
 * signature so callers stay agnostic of the implementation.
 */
import type { CSSProperties } from 'react';
import styles from './Slider.module.css';

export interface SliderProps {
  value: number[];
  onValueChange: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  'aria-label'?: string;
}

export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  className,
  'aria-label': ariaLabel,
}: SliderProps) {
  const current = value[0] ?? min;
  const pct = max > min ? ((current - min) / (max - min)) * 100 : 0;
  return (
    <input
      type="range"
      className={className ? `${styles['slider']} ${className}` : styles['slider']}
      min={min}
      max={max}
      step={step}
      value={current}
      aria-label={ariaLabel}
      style={{ '--wc-slider-fill': `${pct}%` } as CSSProperties}
      onChange={(e) => onValueChange([Number(e.currentTarget.value)])}
    />
  );
}
