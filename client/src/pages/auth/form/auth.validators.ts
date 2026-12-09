// imports
import { z } from 'zod';
import {
  VALIDATOR,
  STRING_ERROR_MESSAGE,
  EMPTY_STRING_ERROR_MESSAGE,
} from '@network-connection/shared';

/** No empty string, trimmed. Blank values are rejected. */
const requiredString = z
  .string(STRING_ERROR_MESSAGE)
  .trim()
  .min(1, EMPTY_STRING_ERROR_MESSAGE);

/** All the `Zod` schemas for authentication */
export const authSchemas = {
  username: z.strictObject({
    username: requiredString
      .toLowerCase()
      .regex(VALIDATOR.user.username.pattern, {
        message: 'Invalid username',
      }),
  }),

  register: z.strictObject({
    displayName: requiredString.regex(VALIDATOR.user.displayName.pattern, {
      message: 'Invalid display name',
    }),
    username: requiredString
      .toLowerCase()
      .regex(VALIDATOR.user.username.pattern, {
        message: 'Invalid username',
      }),
    email: requiredString.toLowerCase().regex(VALIDATOR.user.email.pattern, {
      message: 'Invalid email',
    }),
    password: z
      .string(STRING_ERROR_MESSAGE)
      .min(1, EMPTY_STRING_ERROR_MESSAGE)
      .regex(VALIDATOR.user.password.pattern, {
        message: 'Invalid password',
      }),
    isUserAgree: z.literal(true),
  }),
};
