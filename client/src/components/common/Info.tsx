// Imports
import { useState } from 'react';
import InfoIcon from '../../assets/icons/info.svg?react';

// Types

/** */
export interface InfoProps {
  text: string;
}

/** */
export default function Info({ text }: InfoProps) {
  const [isHover, setIsHover] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
      className="relative"
    >
      <InfoIcon className="size-[1.15em] cursor-help stroke-gray-600 stroke-[2.25]" />
      {isHover && (
        <p className="absolute bottom-full left-full w-[14em] rounded-xl bg-gray-100 p-[0.7em] text-sm text-gray-700">
          {text}
        </p>
      )}
    </div>
  );
}
