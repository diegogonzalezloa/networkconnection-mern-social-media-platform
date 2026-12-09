// Imports
import { useEffect, useMemo, useState } from 'react';
import Input from '../../../../components/common/Input';
import Checkbox from '../../../../components/common/Checkbox';
import Info from '../../../../components/common/Info';
import AtSignIcon from '../../../../assets/icons/at-sign.svg?react';
import EmailIcon from '../../../../assets/icons/email.svg?react';
import LockIcon from '../../../../assets/icons/lock-keyhole.svg?react';
import EyeIcon from '../../../../assets/icons/eye.svg?react';
import EyeOffIcon from '../../../../assets/icons/eye-off.svg?react';
import CheckIcon from '../../../../assets/icons/check.svg?react';
import { VALIDATOR } from '@network-connection/shared';
import type { RegisterState } from './register.action';
import { authSchemas } from '../auth.validators';
import { handleApiResponse } from '../../../../shared/utils/api-client';
import { AnimatePresence, motion } from 'motion/react';

// Consts
const DEBOUNCE_MS = 400 as const;

const PASSWORD_PATTERNS: Record<string, [RegExp, string]> = {
  minCharacters: [/.{8,}/, 'contains at least 8 characters'],
  lowercaseAndUppercase: [
    /(?=.*[a-z])(?=.*[A-Z])/,
    'contains at least both a lowercase (a-z) and uppercase (A-Z) letter',
  ],
  number: [/\d/, 'contains at least a digit'],
  specialCharacter: [
    /[\W_]/,
    'contains at least an special character (like !, @, #, $, or _)',
  ],
};

// Validation schema
const usernameSchema = authSchemas.username;

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type Status =
  'idle' | 'invalid' | 'available' | 'taken' | 'checking' | 'error';

/** Types of the username availability status. */
export type UsernameStatus = {
  status: Status;
  message?: string;
};

/** Type for the API response. */
type Result = {
  outcome: 'available' | 'taken' | 'error';
  message?: string;
} | null;

interface PasswordPatternCheckerProps {
  password: string;
}

/** Props for register component */
export interface RegisterProps {
  state: RegisterState;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Custom hook to handle the username status */
function useUsernameStatus(username: string): UsernameStatus {
  const [result, setResult] = useState<Result>(null);

  // Validates the username pattern
  const parsed = useMemo(
    () => usernameSchema.safeParse({ username }),
    [username],
  );
  const data = parsed.success ? parsed.data : null;

  // Side effect to fetch data from API endpoint `/auth/username`
  useEffect(() => {
    if (!data) return undefined;

    const controller = new AbortController(); // initializes controller

    // Debounce: wait until the user stops typing before hitting the API.
    const timeoutId = setTimeout(async () => {
      try {
        const apiResponse = await handleApiResponse<typeof usernameSchema>(
          'get',
          `/auth/username/${data.username}`,
          undefined,
          { signal: controller.signal },
        );

        if (apiResponse.status === 'success') {
          setResult({
            outcome: apiResponse.payload.data?.available
              ? 'available'
              : 'taken',
            message: apiResponse.payload.message,
          });
        }
      } catch (error) {
        setResult({ outcome: 'error' });
        throw error;
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [data]);

  // Return for empty username
  if (username === '') return { status: 'idle' };

  // Return for invalida username pattern
  if (!parsed.success)
    return {
      status: 'invalid',
      message: parsed.error.issues[0]?.message ?? 'Invalid username',
    };

  // Posible return for API response
  if (result) {
    switch (result.outcome) {
      case 'available':
        return {
          status: result.outcome,
          message: result.message ?? 'This username is available',
        };

      case 'taken':
        return {
          status: result.outcome,
          message: result.message ?? 'This username already exists',
        };

      default:
        return { status: result.outcome };
    }
  }

  return { status: 'checking', message: 'Checking availability...' };
}

/**
 * Function to set the username info text color according to the username status
 */
function setUsernameInfoColor(status: Status) {
  switch (status) {
    case 'checking':
      return 'var(--color-gray-600)';
    case 'available':
      return 'var(--color-success)';
    default:
      return 'var(--color-error)';
  }
}

/** */
const PasswordPatternChecker = ({ password }: PasswordPatternCheckerProps) => (
  <motion.ul
    initial={{ height: 0, padding: 8 }}
    animate={{ height: 'auto', padding: 8 }}
    exit={{ height: 0, padding: 0 }}
    transition={{
      height: { duration: 0.3, ease: 'easeInOut' },
      padding: { delay: 0.3, duration: 0 },
    }}
    style={{ overflow: 'hidden' }}
    className="rounded-2xl bg-gray-100 font-medium"
  >
    {Object.entries(PASSWORD_PATTERNS).map(([key, pattern]) => {
      const isMet = pattern[0].test(password);

      return (
        <li
          key={key}
          style={{
            color: isMet ? 'var(--color-success)' : 'var(--color-gray-600)',
          }}
          className="relative"
        >
          <CheckIcon
            style={{
              stroke: isMet ? 'var(--color-success)' : 'var(--color-gray-600)',
            }}
            className="stroke-2.5 absolute top-1.25 left-0 size-4"
          />
          <span className="ml-5">{pattern[1]}</span>
        </li>
      );
    })}
  </motion.ul>
);

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/** Component which contains the form to log in the application. */
export default function Register({ state }: RegisterProps) {
  // States
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);
  const [username, setUsername] = useState(state.values?.username ?? '');
  const [password, setPassword] = useState('');
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  // Reset the password strength every time the action returns a new state
  // After each form submission
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    setPassword('');
    setUsername(state.values?.username ?? '');
  }

  // Checks the username availability on application server. This function only
  // runs when username state changes.
  const usernameStatus = useUsernameStatus(username);
  const usernameInfoColor = setUsernameInfoColor(usernameStatus.status);

  return (
    <>
      <div className="custom-space sm:grid sm:grid-cols-2 sm:space-y-0! sm:gap-x-3">
        {/* Display name */}
        <div className="field-container">
          <label htmlFor="displayName">Display Name</label>
          <Input
            type="text"
            id="displayName"
            name="displayName"
            placeholder="John Doe"
            className="input pl-[0.8em]!"
            required
            isFailed={!!state.errors?.displayName}
            defaultValue={state.values?.displayName}
            aria-invalid={!!state.errors?.displayName}
            aria-describedby={
              state.errors?.displayName ? 'display-name-error' : undefined
            }
          />
          {state.errors?.displayName && (
            <p className="error">{state.errors.displayName}</p>
          )}
        </div>

        {/* Username */}
        <div className="field-container">
          <div className="flex items-center gap-x-1.5">
            <label htmlFor="username">Username</label>
            <Info text={VALIDATOR.user.username.message} />
          </div>
          <div className="input-container">
            <AtSignIcon className="input-icon" />
            <Input
              type="text"
              id="username"
              name="username"
              autoComplete="username"
              placeholder="john.doe"
              onChange={(e) => setUsername(e.target.value)}
              className="input"
              required
              isFailed={!!state.errors?.username}
              defaultValue={state.values?.username}
              aria-invalid={!!state.errors?.username}
              aria-describedby={
                state.errors?.username ? 'username-error' : undefined
              }
            />
          </div>
          {usernameStatus.status !== 'idle' &&
          usernameStatus.status !== 'error' ? (
            <p className="text-sm" style={{ color: usernameInfoColor }}>
              {usernameStatus.message}
            </p>
          ) : (
            state.errors?.username && (
              <p className="error">{state.errors.username}</p>
            )
          )}
        </div>
      </div>

      {/* Email address */}
      <div className="field-container">
        <label htmlFor="email">Email address</label>
        <div className="input-container">
          <EmailIcon className="input-icon" />
          <Input
            type="text"
            id="email"
            name="email"
            autoComplete="email"
            placeholder="john.doe@email.com"
            className="input"
            required
            isFailed={!!state.errors?.email}
            defaultValue={state.values?.email}
            aria-invalid={!!state.errors?.email}
            aria-describedby={state.errors?.email ? 'email-error' : undefined}
          />
        </div>
        {state.errors?.email && <p className="error">{state.errors.email}</p>}
      </div>

      {/* Password */}
      <div
        onFocus={() => setIsPasswordFocused(true)}
        onBlur={() => setIsPasswordFocused(false)}
        className="space-y-2"
      >
        <div className="field-container">
          <div className="flex items-center gap-x-1.5">
            <label htmlFor="password">Password</label>
            <Info text={VALIDATOR.user.password.message} />
          </div>
          <div className="input-container">
            <LockIcon className="input-icon" />
            <Input
              type={isPasswordHidden ? 'password' : 'text'}
              id="password"
              name="password"
              autoComplete="off"
              placeholder="&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;"
              onChange={(e) => setPassword(e.target.value)}
              className="input password"
              required
              isFailed={!!state.errors?.password}
              aria-invalid={!!state.errors?.password}
              aria-describedby={
                state.errors?.password ? 'password-error' : undefined
              }
            />
            <button
              type="button"
              onClick={() => setIsPasswordHidden(!isPasswordHidden)}
              title={`${isPasswordHidden ? 'Show' : 'Hide'} password`}
              className="password-button"
            >
              {isPasswordHidden ? (
                <EyeIcon className="input-icon password-icon" />
              ) : (
                <EyeOffIcon className="input-icon password-icon" />
              )}
            </button>
          </div>
          {state.errors?.password && (
            <p className="error">{state.errors.password}</p>
          )}
        </div>

        {/* Pattern check list */}
        <AnimatePresence initial={false}>
          {isPasswordFocused && <PasswordPatternChecker password={password} />}
        </AnimatePresence>
      </div>

      {/* Checkbox for GDPR */}
      <div className="field-container">
        <div className="grid grid-cols-[auto_1fr] gap-x-[1ex] text-gray-600">
          <Checkbox
            id="isUserAgree"
            name="isUserAgree"
            defaultChecked={state.values?.isUserAgree}
            className="mt-1"
          />
          <span>
            I agree to the{' '}
            <a href="http://" target="_blank" rel="noopener noreferrer">
              Terms of Services
            </a>{' '}
            and{' '}
            <a href="http://" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>{' '}
            (GDPR Complaint).
          </span>
        </div>
        {state.errors?.isUserAgree && (
          <p className="error">You must agree with terms and conditions</p>
        )}
      </div>
    </>
  );
}
