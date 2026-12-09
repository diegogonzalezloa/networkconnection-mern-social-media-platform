/** Checks out if a value is a Record. */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Checks out if an unknown value is a string  */
export const isString = (value: unknown): value is string =>
  typeof value === 'string' && value !== '';
