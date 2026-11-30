/**
 * Internal plumbing for the views shipped with the library.
 *
 * Built-in views need far more than the public ViewContext (employees,
 * assets, pools, approval handlers, …). The shell attaches its full grid
 * props under a symbol key so built-ins can read them without that internal
 * shape becoming part of the public API.
 */
import type { ReactNode } from 'react';
import type { CalendarViewGridProps } from '../../ui/CalendarViewGrid';
import type { CalendarViewDefinition, ViewContext } from '../viewDefinition';

export const BUILTIN_CONTEXT: unique symbol = Symbol('works-calendar.builtin-view-context');

export interface BuiltinViewContext extends ViewContext {
  [BUILTIN_CONTEXT]: CalendarViewGridProps;
}

type BuiltinViewDefinition = Omit<CalendarViewDefinition, 'render'> & {
  render(ctx: ViewContext, grid: CalendarViewGridProps): ReactNode;
};

/** Define a built-in view whose render also receives the shell's grid props. */
export function builtinView(def: BuiltinViewDefinition): CalendarViewDefinition {
  const { render, ...meta } = def;
  return {
    ...meta,
    render(ctx: ViewContext) {
      const grid = (ctx as Partial<BuiltinViewContext>)[BUILTIN_CONTEXT];
      if (!grid) {
        throw new Error(`[works-calendar] The "${def.id}" view must be rendered by <Calendar> or <WorksCalendar>.`);
      }
      return render(ctx, grid);
    },
  };
}
