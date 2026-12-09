// Imports
import express, {
  type Express,
  type RequestHandler,
  type ErrorRequestHandler,
} from 'express';
import helmet from 'helmet';
import cors, { type CorsOptions } from 'cors';
import ExpressMongoSanitize from 'express-mongo-sanitize';
import { xss, type XssSanitizerOptions } from 'express-xss-sanitizer';
import limiters from '../shared/middleware/limiters.ts';
import cookieParser from 'cookie-parser';
import { type Boom, notFound, isBoom, boomify } from '@hapi/boom';
import { env } from '../config/env.ts';
import loadEndpoints from '../modules/index.ts';
import {
  getLogData,
  httpLogger,
  httpLoggerMiddleware,
  logger,
} from '../shared/utils/logger.ts';
import { isRecord } from '../shared/utils/helpers.ts';

/* -------------------------------------------------------------------------- */
/* Middleware Helpers and options                                             */
/* -------------------------------------------------------------------------- */

/**
 * Cross-Origin Resource Sharing (CORS) Options: sets the headers that tell
 * server which origins, methods, and header requests can be read.
 */
const corsOptions: CorsOptions = {
  origin: env.clientUrl,
  credentials: true, // Allows cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

/**
 * MongoDB Injection: strips the request inputs to prevent MongoDB operators on
 * queries.
 *
 * - In Express 5 `req.query` is a getter on the prototype, so sanitizing the
 * object it return in place has no lasting effect. The `req.query` is
 * re-defines so that is writable and configurable.
 *
 * - `req.params` is not sanitize at global level. It is sanitized at route
 * level.
 */
const sanitizeMongoDBInjectionMiddleware: RequestHandler = (
  req,
  _res,
  next,
) => {
  if (req.body !== undefined && req.body !== null) {
    ExpressMongoSanitize.sanitize(req.body);
  }

  Object.defineProperty(req, 'query', {
    value: ExpressMongoSanitize.sanitize(req.query),
    configurable: true,
    enumerable: true,
    writable: true,
  });

  next();
};

/** Xss sanitizer options */
const xssSanitizerOptions: XssSanitizerOptions = {
  allowedKeys: ['password', 'newPassword', 'confirmPassword'],
};

/**
 * Route not Found: throws an HTTP 404 error if the route path or method does
 * not exist on the API.
 */
const handleNotFoundRouteMiddleware: RequestHandler = (req) => {
  throw notFound(`${req.method} ${req.originalUrl} route missing.`);
};

/**
 * Normalizes anything that can be thrown (Error, string, object...) into a
 * Boom error.
 */
function toBoom(err: unknown): Boom {
  if (isBoom(err)) return err;

  const error =
    err instanceof Error ? err : new Error('Unknown error.', { cause: err });

  const { status, statusCode } = error as {
    status?: unknown;
    statusCode?: unknown;
  };

  const code = typeof status === 'number' ? status : statusCode;

  return typeof code === 'number' &&
    Number.isInteger(code) &&
    code >= 400 &&
    code < 500
    ? boomify(error, { statusCode: code })
    : boomify(error);
}

/**
 * Global Error Middleware: centralizes the errors of all the routes, and throws
 * an API error response.
 */
const handleErrorMiddleware: ErrorRequestHandler = (
  err: unknown,
  req,
  res,
  next,
): void => {
  const error = toBoom(err);

  // pino-http writes ONE line with the real message, stack, and cause.
  // 4xx needs nothing extra: the access line already carries the status.
  if (error.isServer) res.err = error;

  // Once headers are sent the response cannot be replaced: delegate to the
  // default Express handler, which closes the connection.
  if (res.headersSent) {
    next(error);
    return;
  }

  // Get Boom error output
  const { statusCode, payload, headers } = error.output;

  // Log the error
  const logData = getLogData(res, error);
  httpLogger(req, statusCode >= 500 ? 'error' : 'warn', logData);

  // Get HTTP response
  const details =
    !error.isServer && isRecord(error.data) && isRecord(error.data.details)
      ? error.data.details
      : undefined;

  // Error response and Boom may set headers (e.g. WWW-Authenticate, Allow). The
  // client receives a generic message for server errors
  res
    .set(headers)
    .status(statusCode)
    .json({
      requestId: req.id,
      status: 'fail',
      payload,
      ...(details ? { details } : {}),
    });
  return;
};

/* -------------------------------------------------------------------------- */
/* Global middlewares and routes                                              */
/* -------------------------------------------------------------------------- */

/**
 * Middleware and Routes: loads all the global middlewares, routes, and the
 * error handling middleware.
 */
function loadMiddlewareAndRoutes(): Express {
  try {
    const app: Express = express(); // Express application instance

    // Global middlewares
    app.use(httpLoggerMiddleware); // http logger
    app.use(helmet()); // Sets HTTP security response headers
    app.use(cors(corsOptions)); // Enforces CORS whitelist (SPA production
    // domain only)
    app.use(express.json({ limit: '100kb' })); // Parses JSON request bodies;
    // rejects payloads > 100 kb
    app.use(sanitizeMongoDBInjectionMiddleware); // Strips MongoDB operator
    // characters ($, .) from req.body, req.params, and req.query
    app.use(xss(xssSanitizerOptions)); // sanitizes input data to prevent Cross
    // Site Scripting (XSS) attack
    app.use(limiters.global.throttling); // Adds progressive delay after 50
    // req / 15 min; max delay 2 000 ms
    app.use(limiters.global.rate); // 100 req in a window of 15 min per IP
    // globally
    app.use(cookieParser(env.cookieSecret)); // reads cookies from browser

    // Entry route, which load all the endpoints
    app.use(env.app.prefix, loadEndpoints());

    // Route not found
    app.use(handleNotFoundRouteMiddleware);

    // Global error handler middleware
    app.use(handleErrorMiddleware);

    // Returns the Express application instance
    logger.info('The global middleware and routes are working');
    return app;
  } catch (error) {
    throw new Error(
      'There is a trouble running the global middleware and routes',
      {
        cause: error,
      },
    );
  }
}

export default loadMiddlewareAndRoutes;
