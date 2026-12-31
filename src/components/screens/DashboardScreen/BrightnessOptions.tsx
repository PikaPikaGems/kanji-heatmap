import { useId } from "react";

/** Popover section: a radio per way of mapping counts to cell brightness. */
export const BrightnessOptions = <K extends string>({
  title,
  options,
  labels,
  value,
  onChange,
}: {
  title: string;
  options: readonly K[];
  labels: Record<K, string>;
  value: K;
  onChange: (option: K) => void;
}) => {
  const groupName = useId();
  const idPrefix = useId();

  return (
    <div>
      <div className="mb-3 text-xs font-extrabold uppercase text-muted-foreground">
        {title}
      </div>
      <div className="flex flex-wrap justify-center">
        {options.map((option) => {
          const inputId = `${idPrefix}-${option}`;
          return (
            <div key={option} className="flex mx-2 mt-1.5 space-x-2">
              <input
                type="radio"
                id={inputId}
                name={groupName}
                checked={value === option}
                onChange={() => onChange(option)}
                className="w-4 h-4 shrink-0 accent-primary"
              />
              <label
                htmlFor={inputId}
                className="text-xs font-medium leading-none translate-y-0.5"
              >
                {labels[option]}
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
};
