// imports
import type { Request, RequestHandler } from 'express';
import type { AuditEvent } from '../utils/logger.ts';

/* -------------------------------------------------------------------------- */
/* Set event middleware                                                       */
/* -------------------------------------------------------------------------- */

/** The event property type */
export type EventLocals = Record<'event', AuditEvent>;

/**
 * Return type for audit event middleware. It shape the `res.locals` to add the
 * property event `res.locals.event`
 */
export type AuditEventMiddleware = RequestHandler<
  Request['params'],
  unknown,
  unknown,
  Request['query'],
  EventLocals
>;

/* -------------------------------------------------------------------------- */
/* Set event middleware                                                       */
/* -------------------------------------------------------------------------- */

/**
 * This middleware establishes the event type in each route. It is important
 * take into account that this middleware comes first.
 */
function auditEvent(event: AuditEvent): AuditEventMiddleware {
  return (_req, res, next) => {
    res.locals.event = event;
    next();
  };
}

export default auditEvent;
