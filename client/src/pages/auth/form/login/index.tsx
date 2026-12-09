// imports
import { useState } from 'react';
import Input from '../../../../components/common/Input';
import UserIcon from '../../../../assets/icons/user.svg?react';
import LockIcon from '../../../../assets/icons/lock-keyhole.svg?react';
import EyeIcon from '../../../../assets/icons/eye.svg?react';
import EyeOffIcon from '../../../../assets/icons/eye-off.svg?react';
import ShieldIcon from '../../../../assets/icons/shield.svg?react';
import Checkbox from '../../../../components/common/Checkbox';
import type { LoginState } from './login.action';

// Types

/** Props for login component */
export interface LoginProps {
  state: LoginState;
}

/** Component which contains the form to log in the application. */
export default function Login({ state }: LoginProps) {
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);
  const [isSessionRemembered, setIsSessionRemembered] = useState(false);

  return (
    <>
      {/* Email or username */}
      <div className="field-container">
        <label htmlFor="identifier">Email or Username</label>
        <div className="input-container">
          <UserIcon className="input-icon" />
          <Input
            type="text"
            id="identifier"
            name="identifier"
            autoComplete="email"
            placeholder="name@example.com or username"
            required
            isFailed={!!state.errors?.identifier}
            defaultValue={state.values?.identifier}
            aria-invalid={!!state.errors?.identifier}
            aria-describedby={
              state.errors?.identifier ? 'identifier-error' : undefined
            }
            className="input"
          />
        </div>
      </div>

      {/* Password */}
      <div className="field-container">
        <div className="flex justify-between">
          <label htmlFor="password">Password</label>
          <a href="http://" target="_blank" rel="noopener noreferrer">
            Forgot password?
          </a>
        </div>
        <div className="input-container">
          <LockIcon className="input-icon" />
          <Input
            type={isPasswordHidden ? 'password' : 'text'}
            id="password"
            name="password"
            autoComplete="off"
            placeholder="&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;"
            isFailed={!!state.errors?.password}
            aria-invalid={!!state.errors?.password}
            aria-describedby={
              state.errors?.password ? 'password-error' : undefined
            }
            required
            className="input password"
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
      </div>

      <div className="flex justify-between gap-x-3 text-gray-600">
        {/* Remember session */}
        <div className="flex items-center gap-x-[1ex]">
          <Checkbox state={[isSessionRemembered, setIsSessionRemembered]} />
          <span>Remember session</span>
        </div>

        {/* Rate limited */}
        <div className="flex items-center gap-x-[1ex]">
          <ShieldIcon className="size-[1.15em] fill-success" />
          <span>Rate-limited</span>
        </div>
      </div>
    </>
  );
}
