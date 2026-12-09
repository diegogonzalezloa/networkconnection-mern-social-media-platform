// imports
import { z } from 'zod';
import { authSchemas } from '../auth.validators';
import { handleApiResponse } from '../../../../shared/utils/api-client';

// Const
const registerSchema = authSchemas.register;

// types

/** Object state for register action. */
export type RegisterState = {
  success: boolean;
  errors?: {
    displayName?: string;
    username?: string;
    email?: string;
    password?: string;
    isUserAgree?: string;
  };
  values?: {
    displayName: string;
    username: string;
    email: string;
    isUserAgree: boolean;
  }; // never each the password back
  message?: string;
};

// Action

/** Contains the register process after sending the data from form. */
export async function registerAction(
  _previousState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const raw = {
    displayName: (formData.get('displayName') as string) ?? '',
    username: (formData.get('username') as string) ?? '',
    email: (formData.get('email') as string) ?? '',
    password: (formData.get('password') as string) ?? '',
    isUserAgree: (formData.get('isUserAgree') as string) === 'on',
  };

  // validation
  const parsed = registerSchema.safeParse(raw);

  if (!parsed.success) {
    const err = z.treeifyError(parsed.error);
    return {
      success: false,
      errors: {
        displayName: err.properties?.displayName?.errors[0] ?? '',
        username: err.properties?.username?.errors[0] ?? '',
        email: err.properties?.email?.errors[0] ?? '',
        password: err.properties?.password?.errors[0] ?? '',
        isUserAgree: err.properties?.isUserAgree?.errors[0] ?? '',
      },
      values: {
        displayName: raw.displayName,
        username: raw.username,
        email: raw.email,
        isUserAgree: raw.isUserAgree,
      },
    };
  }

  // Request '/auth/register' to API
  const controller = new AbortController();
  const apiResponse = await handleApiResponse<typeof registerSchema>(
    'post',
    '/auth/register',
    parsed.data,
    { signal: controller.signal },
  );
  controller.abort();

  if (apiResponse.payload.statusCode === 409) {
    return {
      success: false,
      errors: {
        username: apiResponse.payload.message ?? '',
      },
      values: {
        displayName: raw.displayName,
        username: raw.username,
        email: raw.email,
        isUserAgree: raw.isUserAgree,
      },
    };
  }

  const isSuccess = apiResponse.status === 'success';
  return {
    success: isSuccess,
    ...(isSuccess && { message: apiResponse.payload.message }),
  };
}
