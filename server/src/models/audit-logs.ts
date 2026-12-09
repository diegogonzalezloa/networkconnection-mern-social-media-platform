// imports
import { EVENT_VALUES } from '../shared/utils/logger.ts';
import mongoose from '../shared/utils/mongoose.ts';
import type { BaseModel, Types } from '../shared/utils/mongoose.ts';
import type { Role } from './users.ts';

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const OUTCOMES = ['success', 'failure', 'denied'] as const;

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type Outcome = (typeof OUTCOMES)[number];

/** */
export type IAuditLog = {
  event: string;
  outcome: Outcome;
  actor: { userId: Types.ObjectId; role?: Role };
  target?: { type: string; id: string };
  ip?: string;
  userAgent?: string;
  requestId?: string;
  metadata?: Record<string, unknown>; // small allow-listed data,
  // e.g. { from, to }
};

/* -------------------------------------------------------------------------- */
/* Mongoose schema                                                            */
/* -------------------------------------------------------------------------- */

const auditLogSchema = new mongoose.Schema<IAuditLog, BaseModel<IAuditLog>>({
  event: {
    type: String,
    enum: EVENT_VALUES.filter((e) => e !== 'unspecified'),
    required: true,
  },

  outcome: {
    type: String,
    enum: OUTCOMES,
    required: true,
  },
});

/** Mongoose AuditLog Model  */
const AuditLog = mongoose.model<IAuditLog, BaseModel<IAuditLog>>(
  'auditLogs',
  auditLogSchema,
  'auditLogs',
);

export default AuditLog;
