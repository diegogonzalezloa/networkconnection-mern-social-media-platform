// Imports
import type { Response, CookieOptions } from 'express';
import { env } from '../../config/env.ts';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Check if the value is a plain object */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Check if the value is a string */
export const isString = (value: unknown): value is string =>
  typeof value === 'string';

/**
 * Success response with message:
 *
 * `res.status(statusCode).json({ status: 'success', message });
 * `
 */
export function successResponse(
  res: Response,
  message: string,
  statusCode: number = 200,
  data?: Record<string, unknown>,
) {
  res.status(statusCode).json({
    status: 'success',
    payload: { statusCode, message, data },
  });
}

/**
 * Success response with payload object:
 *
 * `res.status(statusCode).json({ status: 'success', payload: { ... } });
 * `
 */
export function successResponseWithPayload(
  res: Response,
  payload: object,
  statusCode?: number,
) {
  res.status(statusCode ?? 200).json({
    status: 'success',
    ...(isRecord(payload) ? payload : {}),
  });
}

/** Base cookie options: `Secure`, `HttpOnly`, `SameSite` and `Signed` */
export const cookieOptions: CookieOptions = {
  secure: env.nodeEnv === 'production',
  httpOnly: true,
  sameSite: 'lax',
  signed: true,
};
