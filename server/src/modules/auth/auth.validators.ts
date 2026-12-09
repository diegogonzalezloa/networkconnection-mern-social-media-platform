// Imports
import * as z from 'zod';
import {
  VALIDATOR,
  STRING_ERROR_MESSAGE,
  EMPTY_STRING_ERROR_MESSAGE,
} from '@network-connection/shared';

/* -------------------------------------------------------------------------- */
/* Reusable building blocks                                                   */
/* -------------------------------------------------------------------------- */

/** No empty string, trimmed. Blank values are rejected. */
const requiredString = z
  .string(STRING_ERROR_MESSAGE)
  .trim()
  .min(1, EMPTY_STRING_ERROR_MESSAGE);

/** The Zod schemas needed to validate the inputs from auth endpoint. */
const authSchemas = {
  body: {
    register: z.strictObject({
      username: requiredString
        .toLowerCase()
        .regex(VALIDATOR.user.username.pattern, {
          message: VALIDATOR.user.username.message,
        }),
      email: requiredString.toLowerCase().regex(VALIDATOR.user.email.pattern, {
        message: VALIDATOR.user.email.message,
      }),
      password: z
        .string(STRING_ERROR_MESSAGE)
        .min(1, EMPTY_STRING_ERROR_MESSAGE)
        .regex(VALIDATOR.user.password.pattern, {
          message: VALIDATOR.user.password.message,
        })
        .refine(
          (v) => Buffer.byteLength(v) <= 72,
          'Password cannot be longer than 72 bytes',
        ),
      displayName: requiredString.regex(VALIDATOR.user.displayName.pattern, {
        message: VALIDATOR.user.displayName.message,
      }),
      isUserAgree: z.boolean(),
    }),

    verifyEmail: z.strictObject({
      token: requiredString.regex(VALIDATOR.general.jwt.pattern, {
        message: VALIDATOR.general.jwt.message,
      }),
    }),

    logIn: z.strictObject({
      identifier: requiredString,
      password: requiredString,
    }),
  },

  params: {
    username: z.strictObject({
      username: requiredString.toLowerCase(),
    }),
  },

  cookies: {
    refreshToken: z.object({
      refreshToken: requiredString.regex(VALIDATOR.general.jwt.pattern, {
        message: VALIDATOR.general.jwt.message,
      }),
    }),
  },
};

export default authSchemas;
