// Imports
import type { ZodType, output } from 'zod';
import type { Request, RequestHandler } from 'express';
import type { EventLocals } from './audit-event.ts';
import { badData } from '@hapi/boom';

/* -------------------------------------------------------------------------- */
/* Type                                                                       */
/* -------------------------------------------------------------------------- */

type Source = 'body' | 'params' | 'query';

export type ValidateLocals<K extends Source, S extends ZodType> = EventLocals &
  Record<K, output<S>>;

/**
 * Return type of the validate middleware. It also shape of `res.locals` once
 * `validate()` has run for a given schema.
 */
export type ValidateHandler<
  K extends Source,
  S extends ZodType,
> = RequestHandler<
  Request['params'],
  unknown,
  unknown,
  Request['query'],
  ValidateLocals<K, S>
>;

/** Shape of one validation problem sent back to the client. */
export interface ValidationIssue {
  path: string;
  message: string;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Parses `input` with `schema`; returns the typed data or throws a 422 Boom
 * error. */
function parseOrThrow<S extends ZodType>(schema: S, input: unknown): output<S> {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw badData('Validation failed', {
      details: {
        issues: result.error.issues.map(({ path, message }) => ({
          path: path.map(String).join('.'), // String() is needed: paths may
          // contain symbols
          message,
        })),
      },
    });
  }

  return result.data;
}

/* -------------------------------------------------------------------------- */
/* Validate                                                                   */
/* -------------------------------------------------------------------------- */

function createValidator<K extends Source>(source: K) {
  return <S extends ZodType>(schema: S): ValidateHandler<K, S> =>
    (req, res, next) => {
      const raw: unknown = req[source];
      const data = parseOrThrow(schema, raw);

      (res.locals as Record<string, unknown>)[source] = data;
      next();
    };
}

/**
 * Validator Object: validates Zod schemas for Express body, params, or query.
 */
const validate = {
  body: createValidator('body'),
  params: createValidator('params'),
  query: createValidator('query'),
};

export default validate;
