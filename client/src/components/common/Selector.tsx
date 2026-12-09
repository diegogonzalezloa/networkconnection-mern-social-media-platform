// imports
import type { SetStateAction, Dispatch, HTMLAttributes } from 'react';
import Button from './Button';

// Types

/**
 * Necessary props to create the Toggle component. This component has an
 * optional HTML div element attributes. If you want, you can modify the
 * default style or attribute.
 */
export interface SelectorProps<
  S extends SetStateAction<number>,
> extends HTMLAttributes<HTMLDivElement> {
  state: [number, Dispatch<S>];
  values: Array<string>;
  enabledBackgroundColor?: string;
  disabledBackgroundColor?: string;
  enabledColor?: string;
  disabledColor?: string;
}

/**
 * Toggle button to switch value.
 *
 * Default style: `grid [&>button]:cursor-pointer`
 */
export default function Selector({
  state,
  values,
  enabledBackgroundColor,
  disabledBackgroundColor,
  enabledColor,
  disabledColor,
  className,
  ...restAttributes
}: SelectorProps<number>) {
  const [number, dispatch] = state;

  return (
    <div
      className={`grid *:cursor-pointer! ${className}`}
      {...restAttributes}
      style={{
        gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))`,
      }}
    >
      {values.map((value, index) => {
        const isDisabled = number !== index;

        return (
          <Button
            key={index}
            onClick={() => dispatch(index)}
            omitDisabledAttribute={true}
            isDisabled={isDisabled}
            enabledBackgroundColor={enabledBackgroundColor}
            disabledBackgroundColor={disabledBackgroundColor}
            enabledColor={enabledColor}
            disabledColor={disabledColor}
          >
            {value}
          </Button>
        );
      })}
    </div>
  );
}
