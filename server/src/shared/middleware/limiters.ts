import { type Request, type Response, type NextFunction } from 'express';
import slowDown, { type SlowDownRequestHandler } from 'express-slow-down';
import rateLimit, {
  type RateLimitRequestHandler,
  type RateLimitExceededEventHandler,
} from 'express-rate-limit';
import { tooManyRequests } from '@hapi/boom';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/** Identifies which limiter produced the error (drives the message text). */
export type LimiterKind = 'global' | 'login' | 'register' | 'password reset';

/** Public shape of this module: one entry per group of limiters. */
export interface Limiters {
  readonly global: {
    readonly throttling: SlowDownRequestHandler;
    readonly rate: RateLimitRequestHandler;
  };
  readonly auth: {
    readonly register: RateLimitRequestHandler;
    readonly logIn: RateLimitRequestHandler;
    readonly passwordReset: RateLimitRequestHandler;
  };
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Rate limiting error handling
 */
function handleError(kind: LimiterKind): RateLimitExceededEventHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const err = tooManyRequests(
      `Too many ${
        kind === 'global' ? 'requests from this IP' : `${kind} attempts`
      }.`,
    );

    next(err);
  };
}

const headers = { standardHeaders: 'draft-7', legacyHeaders: false } as const;

/** Kind of limiter in auth endpoint */
const authLimiter = (
  kind: LimiterKind,
  windowMs: number,
  limit: number,
  skipSuccessfulRequests = false,
) =>
  rateLimit(
    Object.freeze({
      windowMs,
      limit,
      skipSuccessfulRequests,
      ...headers,
      handler: handleError(kind),
    }),
  );

/* -------------------------------------------------------------------------- */
/* Limiters (throttling and rate limit)                                       */
/* -------------------------------------------------------------------------- */

/**
 * Contains the global and local limiters
 */
const limiters: Limiters = Object.freeze({
  global: Object.freeze({
    throttling: slowDown(
      Object.freeze({
        windowMs: 15 * 60 * 1000, // 15 minutes
        delayAfter: 50, // allows 50 req per 15 minutes
        delayMs: (hits) => (hits - 50) * 100, // adds 100 ms of delay to every
        // request after the 100th one
        maxDelayMs: 2000,
      }),
    ),
    rate: rateLimit(
      Object.freeze({
        windowMs: 15 * 60 * 1000, // 15 minutes
        limit: 100, // limits each IP to 100 requests per window
        ...headers,
        handler: handleError('global'),
      }),
    ),
  }),

  auth: Object.freeze({
    register: authLimiter(
      'register', // counts every request
      60 * 60 * 1000,
      10,
    ),
    logIn: authLimiter(
      'login', // counts failures only
      15 * 60 * 1000,
      5,
      true,
    ),
    passwordReset: authLimiter('password reset', 60 * 60 * 1000, 5),
  }),
});

export default limiters;
