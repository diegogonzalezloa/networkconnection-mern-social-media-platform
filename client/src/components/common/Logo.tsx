import type { HTMLAttributes } from 'react';

const Avatar = ({
  className,
  ...attributes
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={`${className} mb-6 flex flex-wrap items-center gap-x-2.5`}
    {...attributes}
  >
    <img src="/favicon.svg" alt="App Logo" className="w-11" />
    <h1 className="font-display text-lg font-semibold">NetworkConnection</h1>
  </div>
);

export default Avatar;
