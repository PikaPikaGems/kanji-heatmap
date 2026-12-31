import { useId } from "react";
import { cn } from "@/lib/utils";

/** Popover section: a radio per way of scaling a chart to its counts. */
export const ScaleOptions = <K extends string>({
  title,
  options,
  labels,
  details,
  value,
  onChange,
}: {
  title: string;
  options: readonly K[];
  labels: Record<K, string>;
  /** What each option does, in small text under its label. */
  details?: Record<K, string>;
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
      <div
        className={cn(
          "flex",
          details ? "flex-col gap-3" : "flex-wrap justify-center"
        )}
      >
        {options.map((option) => {
          const inputId = `${idPrefix}-${option}`;
          const detailId = `${inputId}-detail`;
          return (
            <div key={option} className={details ? undefined : "mx-2 mt-1.5"}>
              <div className="flex space-x-2">
                <input
                  type="radio"
                  id={inputId}
                  name={groupName}
                  checked={value === option}
                  onChange={() => onChange(option)}
                  aria-describedby={details && detailId}
                  className="w-4 h-4 shrink-0 accent-primary"
                />
                <label
                  htmlFor={inputId}
                  className="text-xs font-medium leading-none translate-y-0.5"
                >
                  {labels[option]}
                </label>
              </div>
              {details && (
                <p
                  id={detailId}
                  className="pl-6 mt-1 text-xs text-muted-foreground"
                >
                  {details[option]}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
