/**
 * Server-side utilities, exported from works-calendar/adapters.
 *
 * Import from here in Next.js route handlers, Express middleware, etc.
 * Do NOT import in client-side (browser) code.
 *
 * @example
 *   import { createNextHandler } from 'works-calendar/adapters';
 */

export { createNextHandler } from './NextHandler';
export type { NextHandlerOptions, NextRouteHandlers } from './NextHandler';
