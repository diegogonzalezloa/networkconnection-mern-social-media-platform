// Imports
import { useActionState, useState } from 'react';
import type { Dispatch } from 'react';
import Selector from '../../../components/common/Selector';
import Button from '../../../components/common/Button';
import GoogleIconLogo from '../../../assets/icons/google-logo.svg';
import Login from './login';
import Register from './register';
import { loginAction } from './login/login.action';
import { registerAction } from './register/register.action';

// types

/** Sets value type of the auth kind */
export interface FormProps {
  kindState: [number, Dispatch<number>];
}

// Helpers

/** Reusable utility form class */
const formClass =
  'custom-space [&_.error]:text-sm [&_.error]:text-error [&_.field-container]:flex [&_.field-container]:flex-col [&_.field-container]:gap-y-1 [&_.input]:w-full [&_.input]:pl-[2.45em] [&_.input-container]:relative [&_.input-icon]:absolute [&_.input-icon]:top-1/2 [&_.input-icon]:-translate-y-1/2 [&_.input-icon:not(.password-icon)]:left-[0.8em] [&_.password]:pr-[2.6em] [&_.password]:tracking-wider [&_.password-button]:cursor-pointer [&_.password-icon]:right-[0.8em] [&_.password-icon]:size-[1.35em] [&_.password-icon]:stroke-[0.1] [&_label]:font-medium';

/** Reusable utility button class for form */
const formButtonClass = 'w-full p-[0.8em]!';

/** Login form component */
function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, {
    success: false,
  });

  return (
    <form action={formAction} className={formClass}>
      <Login state={state} />
      <Button type="submit" isDisabled={isPending} className={formButtonClass}>
        Sign In to Platform
      </Button>
    </form>
  );
}

/** Register form component */
function RegisterForm({
  setActionState,
}: {
  setActionState: Dispatch<{
    success: boolean;
    message?: string;
  }>;
}) {
  const [state, formAction, isPending] = useActionState(registerAction, {
    success: false,
  });

  if (state.success) setActionState(state);

  return (
    <form action={formAction} className={formClass}>
      <Register state={state} />
      <Button type="submit" isDisabled={isPending} className={formButtonClass}>
        Create Free Account
      </Button>
    </form>
  );
}

// Component

/** Contains the auth form for signin and registration.  */
export default function Form({ kindState }: FormProps) {
  // Kind of authentication state
  const [authKind, setAuthKind] = kindState;

  const [actionState, setActionState] = useState<{
    success: boolean;
    message?: string;
  }>({ success: false });

  const [prevState, setPrevState] = useState(authKind);
  if (authKind !== prevState) {
    setPrevState(authKind);
    setActionState({ success: false });
  }

  return (
    <div>
      <div className="mx-auto max-w-130 space-y-8 [&_.custom-space]:space-y-6 [&_.rule]:h-px [&_.rule]:bg-gray-300">
        <div className="custom-space">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold">
              {authKind === 0 ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-gray-500">
              {authKind === 0
                ? 'Sign in to access your customized Following feed and ' +
                  'social graph.'
                : 'Join the NetworkConnection community to share updates ' +
                  'and explore networks.'}
            </p>
          </div>

          {/* Switch authentication type */}
          <Selector
            state={[authKind, setAuthKind]}
            values={['Sign In', 'Create Account']}
            className="gap-x-2 rounded-2xl border-[1.5px] border-gray-200/70 bg-surface-variant p-1"
            enabledBackgroundColor="white"
            enabledColor="black"
          />

          {/* OAuth Google 2.0 button */}
          {!actionState.success && (
            <Button className="flex w-full justify-center gap-x-4 border border-gray-300 bg-white! p-[0.8em]! text-black!">
              <img
                src={GoogleIconLogo}
                alt="Google Icon Logo"
                className="w-5.5"
              />{' '}
              {authKind === 0 ? 'Continue with Google' : 'Sign up with Google'}
            </Button>
          )}
        </div>

        {actionState.success ? (
          // Success register message
          <p className="rounded-xl border border-success bg-success/15 p-4 text-center font-semibold">
            {actionState.message}
          </p>
        ) : (
          <>
            {/* Email text */}
            <div className="my-4 grid grid-cols-[1fr_auto_1fr] items-center gap-x-4">
              <div className="rule"></div>
              <p className="text-center text-xs font-medium text-gray-600 uppercase">
                {authKind === 0 ? 'or with email' : 'or register with email'}
              </p>
              <div className="rule"></div>
            </div>

            {/* Signin or register Form */}
            {authKind === 0 ? (
              <LoginForm />
            ) : (
              <RegisterForm setActionState={setActionState} />
            )}

            {/* Rule */}
            <div className="rule"></div>

            {/* Successful message */}
            {actionState.success && (
              <p className="rounded-xl border border-success bg-success/15 p-2 text-center">
                {actionState.message}
              </p>
            )}

            {/* Form footer */}
            <div className="space-y-2.5 text-center text-gray-600">
              {authKind === 0 ? (
                <>
                  <p>Just browsing first?</p>
                  <a href="http://" target="_blank" rel="noopener noreferrer">
                    Continue as Guest (Read-Only Feed & Search) &#x2192;
                  </a>
                </>
              ) : (
                <>
                  <p>
                    Already have an account?{' '}
                    <a onClick={() => setAuthKind(0)}>Sign In</a>
                  </p>
                  <a className="text-gray-600">
                    Or explore as Guest (Read-Only) &#x2192;
                  </a>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
