// Imports
import { useState, type InputHTMLAttributes } from 'react';
import CheckCircleIcon from '../../assets/icons/check-circle.svg?react';

/** Reusable input checkbox */
export default function Checkbox({
  id,
  className,
  ...restOfAttributes
}: InputHTMLAttributes<HTMLInputElement>) {
  const [isChecked, setIsChecked] = useState(false);
  const name = id ?? 'checkbox';

  return (
    <label
      htmlFor={name}
      className={`relative inline-block aspect-square w-[1.15em] cursor-pointer rounded-full border-[1.5px] border-gray-600 ${className}`}
    >
      <input
        type="checkbox"
        id={name}
        onChange={(e) => setIsChecked(e.target.checked)}
        className="sr-only size-full"
        {...restOfAttributes}
      />
      {isChecked && (
        <CheckCircleIcon className="absolute top-1/2 left-1/2 size-[calc(100%+2*1.5px)] -translate-1/2 fill-primary! stroke-white! stroke-4!" />
      )}
    </label>
  );
}
