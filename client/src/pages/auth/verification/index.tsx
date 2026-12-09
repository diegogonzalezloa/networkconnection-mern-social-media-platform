// imports
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { handleApiResponse } from '../../../shared/utils/api-client';
import { z } from 'zod';
import Logo from '../../../components/common/Logo';
import Button from '../../../components/common/Button';
import CheckBadgeIcon from '../../../assets/icons/check-badge.svg?react';
import FailedIcon from '../../../assets/icons/failed.svg?react';
import { isRecord, isString } from '../../../shared/utils/helpers';

/** */
type EmailVerification = {
  success: boolean;
  email?: string;
  message?: string;
};

/** */
const jwtSchema = z.string().refine((token) => {
  // Gets the three Base64Url-encoded parts
  const parts = token.split('.');

  // Checks token parts exists
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return false;
  }

  // Checks if each part is base 64 URL
  for (const part of parts) {
    return /^[A-Za-z0-9_-]*$/.test(part) || part.length % 4 !== 1;
  }

  return true;
});

/** */
function useVerifyEmail(token: string | null): EmailVerification {
  const [response, setResponse] = useState<EmailVerification>({
    success: false,
  });

  // Validates the token
  const result = useMemo(() => jwtSchema.safeParse(token), [token]);

  useEffect(() => {
    if (!result.success) return undefined;

    const { data } = result; // gets Zod validator data

    const controller = new AbortController(); // set the controller

    // Make an API server request
    async function requestAPI() {
      const apiResponse = await handleApiResponse(
        'post',
        'auth/verification',
        { token: data },
        { signal: controller.signal },
      );

      // Check if the API response is 'fail'
      if (apiResponse.status === 'fail') return;

      if (!isRecord(apiResponse.payload.data)) return;
      if (!isString(apiResponse.payload.data.email)) return;

      setResponse({
        success: true,
        email: apiResponse.payload.data.email,
        message: apiResponse.payload.message,
      });
    }
    void requestAPI();

    return () => controller.abort();
  }, [result]);

  return response;
}

/** Verification page */
function Verification() {
  // Getting verification token from query parameter
  const [searchParams, _setSearchParams] = useSearchParams();
  const token = searchParams.get('token');

  // Making the verification request to API server
  const emailVerification = useVerifyEmail(token);
  const { success: isSuccess, email, message } = emailVerification;

  // Function to navigate in the browser
  const navigate = useNavigate();

  return (
    <main className="flex min-h-lvh items-center justify-center">
      <div className="main-container max-w-125 space-y-8! p-8 text-center">
        {/* Logo and title */}
        <Logo className="justify-center" />

        {/* Email verification info */}
        <div className="space-y-5">
          {/* Icon */}
          <div className="flex justify-center">
            <div
              style={{
                backgroundColor: `color-mix(in oklab, var(${isSuccess ? '--color-success' : '--color-error'}) /* #15803d */ 10%, transparent)`,
                borderColor: `color-mix(in oklab, var(${isSuccess ? '--color-success' : '--color-error'}) /* #15803d */ 30%, transparent)`,
              }}
              className="rounded-2xl border fill-none p-5 [&>svg]:size-12"
            >
              {isSuccess ? (
                <CheckBadgeIcon className="fill-none stroke-success stroke-2" />
              ) : (
                <FailedIcon className="fill-error stroke-none" />
              )}
            </div>
          </div>

          {/* Is verification success? */}
          <p className="text-center text-2xl font-bold">
            {isSuccess ? message : 'Failed!'}
          </p>

          {/* Additional information */}
          {isSuccess ? (
            <p className="text-gray-600">
              Your account <b>{email}</b> is now active. You can sign in and
              start building your network.
            </p>
          ) : (
            <p className="text-gray-600">
              Something has gone wrong. Try coming back to the email and
              clicking the button or link again.
            </p>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="space-y-3.5 [&>button]:w-full [&>button]:p-[0.5em]!">
          <Button
            type="button"
            onClick={() => {
              void navigate('/auth');
            }}
          >
            Continue to Sign In &#x2192;
          </Button>
          <Button className="border border-gray-300 bg-white! text-black!">
            Explore New Feeds
          </Button>
        </div>
      </div>
    </main>
  );
}

export default Verification;
