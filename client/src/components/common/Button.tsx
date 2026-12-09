// imports
import type { ButtonHTMLAttributes, ReactNode } from 'react';

// types

/**
 * Necessary props to create the Button component. This component has an
 * optional HTML button element attributes. If you want, you can modify the
 * default style or attribute.
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  isDisabled?: boolean;
  omitDisabledAttribute?: boolean;
  enabledBackgroundColor?: string;
  disabledBackgroundColor?: string;
  enabledColor?: string;
  disabledColor?: string;
}

/**
 * Default style: `p-[0.3em] rounded-2xl`
 *
 * Background color: `{
 *  enabled: var(--color-primary),
 *  disabled: var(--color-surface-variant),
 * }`
 *
 * Text color: `{
 *  enabled: white,
 *  disabled: var(--color-gray-500),
 * }`
 *
 * Cursor: `{
 *  enabled: pointer,
 *  disabled: auto,
 * }`
 */
export default function Button({
  children,
  isDisabled,
  omitDisabledAttribute,
  enabledBackgroundColor,
  disabledBackgroundColor,
  enabledColor,
  disabledColor,
  className,
  style,
  ...restAttributes
}: ButtonProps) {
  return (
    <button
      disabled={omitDisabledAttribute ? undefined : isDisabled}
      className={`rounded-2xl p-[0.35em] ${className}`}
      style={{
        backgroundColor: isDisabled
          ? (disabledBackgroundColor ?? 'var(--color-surface-variant)')
          : (enabledBackgroundColor ?? 'var(--color-primary)'),
        color: isDisabled
          ? (disabledColor ?? 'var(--color-gray-500)')
          : (enabledColor ?? 'white'),
        cursor: isDisabled ? 'auto' : 'pointer',
        ...style,
      }}
      {...restAttributes}
    >
      {children}
    </button>
  );
}
