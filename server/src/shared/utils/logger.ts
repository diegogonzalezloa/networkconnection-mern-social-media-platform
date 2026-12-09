// imports
import { env, type LogLevel } from '../../config/env.ts';
import pino, { type SerializedRequest, type SerializedResponse } from 'pino';
import { pinoHttp } from 'pino-http';
import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import type { Boom } from '@hapi/boom';
import * as z from 'zod';

/* -------------------------------------------------------------------------- */
/* Consts                                                                     */
/* -------------------------------------------------------------------------- */

/** Values accepted for an event log */
export const EVENT_VALUES = [
  'auth.username',
  'auth.register',
  'auth.verification',
  'auth.login',
  'auth.refresh',
  'auth.logout',
  'auth.logout_all',
  'auth.password_reset',
  'auth.password_reset_complete',
  'auth.google',
  'auth.google_callback',
  'unspecified',
] as const;

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/** Event names accepted */
export type AuditEvent = (typeof EVENT_VALUES)[number];

/** Audit type for Express request logs. Extra fields are allowed */
export interface LogData {
  /** auth.register, auth.login, etc */
  event: AuditEvent;
  /** Context */
  message: string;
  /** success, duplicate_email, invalid_credentials, etc */
  outcome: string;
  /** Internal id only. Omit it when there is none */
  userId?: string | number | undefined;
  [key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* Logger                                                                     */
/* -------------------------------------------------------------------------- */

// Checks out if the environment phase is production
const isDev = env.nodeEnv === 'development';

/** Logger which handles the level and format of logs. */
export const logger = pino({
  //Dev: everything. Prod: "info" by default
  level: env.logLevel,

  // ISO timestamps in UTC, and "info"/"error" as text instead of numbers
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },

  // `*` covers one level, so list depths explicitly. Safety net only: don't log
  // bodies.
  redact: {
    paths: [
      'password',
      '*.password',
      '*.*.password',
      'passwordHash',
      '*.passwordHash',
      '*.*.passwordHash',
      'token',
      '*.token',
      '*.*.token',
      'refreshToken',
      '*.refreshToken',
      '*.*.refreshToken',
      'secret',
      '*.secret',
      '*.*.secret',
    ],
    censor: '[REDACTED]',
  },

  // Pretty transport only in development (not test, not an unset NODE_ENV)
  ...(isDev
    ? { transport: { target: 'pino-pretty', options: { colorize: true } } }
    : {}),
});

/* -------------------------------------------------------------------------- */
/* HTTP Logger                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Pino Http global middleware which is responsable for logging all the Express
 * requests and responses.
 */
export const httpLoggerMiddleware = pinoHttp({
  logger,
  // Request ID: lets follow one request across all its log lines
  genReqId: (_req, res) => {
    const id = randomUUID();
    res.setHeader('X-Request-Id', id);
    return id;
  },
  // 5xx = error, 4xx = warn, the rest = info
  customLogLevel: (_req, res, err) =>
    err || res.statusCode >= 500
      ? 'error'
      : res.statusCode >= 400
        ? 'warn'
        : 'info',
  serializers: {
    // allow list serializer
    req: (req: SerializedRequest) => ({
      id: req.id,
      method: req.method,
      // no query string
      path: typeof req.url === 'string' ? req.url.split('?')[0] : undefined,
      remoteAddress: req.remoteAddress,
      userAgent: req.headers?.['user-agent'],
    }),
    res: (res: SerializedResponse) => ({ statusCode: res.statusCode }),
  },
});

/** Gets necessary data to print a logs */
export function getLogData(res: Response, err: Boom): LogData {
  // Gets event from locals
  const locals: Record<string, unknown> = res.locals;
  const result = z.object({ event: z.enum(EVENT_VALUES) }).safeParse(locals);
  const event = result.success ? result.data.event : 'unspecified';

  // Gets the outcome and message from Boom error payload
  const { error, message } = err.output.payload;
  const outcome = error.toLowerCase().replace(/\s+/g, '_');

  return { event, outcome, message };
}

/**
 * Writes a level audit entry through the request-scoped pino-http
 * logger
 */
export function httpLogger(req: Request, level: LogLevel, data: LogData) {
  const { message, event, outcome, userId } = data;
  const { ip } = req;

  req.log[level](
    {
      event: event.trim().toLowerCase().replace(/\s+/g, '.'),
      outcome: outcome.trim().toLowerCase().replace(/\s+/g, '_'),
      userId,
      ip,
    },
    message,
  );
}
