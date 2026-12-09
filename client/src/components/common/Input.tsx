import type { InputHTMLAttributes } from 'react';

// types

/** */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  isFailed?: boolean;
}

/**
 * Input component
 */
export default function Input({ isFailed, className, ...props }: InputProps) {
  return (
    <input
      className={`rounded-2xl border p-[0.8em] placeholder:text-gray-400 focus:ring-2 focus:ring-primary focus:outline-none ${className}`}
      {...props}
      style={{
        borderColor: isFailed ? 'var(--color-error)' : 'var(--color-gray-300)',
      }}
    />
  );
}
