// imports
import * as z from 'zod';
import {
  STRING_ERROR_MESSAGE,
  EMPTY_STRING_ERROR_MESSAGE,
} from '@network-connection/shared';

// types

/** Object state for login action. */
export type LoginState = {
  success: boolean;
  errors?: {
    identifier?: string;
    password?: string;
  };
  values?: { identifier: string }; // never each the password back
};

// Schema

/** No empty string, trimmed. Blank values are rejected. */
const requiredString = z
  .string(STRING_ERROR_MESSAGE)
  .trim()
  .min(1, EMPTY_STRING_ERROR_MESSAGE);

/** Zod schema for the login validation. */
const loginSchema = z.strictObject({
  identifier: requiredString,
  password: requiredString,
});

// Action

/** Contains the login process after sending the data from form. */
export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const raw = {
    identifier: (formData.get('identifier') as string) ?? '',
    password: (formData.get('password') as string) ?? '',
  };

  // validation
  const result = loginSchema.safeParse(raw);

  if (!result.success) {
    const err = z.treeifyError(result.error);
    return {
      success: false,
      errors: {
        identifier: err.properties?.identifier?.errors[0] ?? '',
        password: err.properties?.password?.errors[0] ?? '',
      },
      values: {
        identifier: raw.identifier,
      },
    };
  }

  // Request '/auth/register' to API
  const res = await fetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(result.data),
  });

  console.log(res);

  return { success: true };
}
