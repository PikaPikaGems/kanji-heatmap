import { cn } from "@/lib/utils";

type PillOption<V extends string> = {
  value: V;
  /** Full name, for screen readers ("Grade 1", "Not in JLPT"). */
  label: string;
  /** What the pill shows ("1", "~"). */
  shortLabel: string;
  /** The level's background color class, e.g. "bg-green-500". */
  dotCn: string;
  /** The level's border color class, e.g. "border-green-500". */
  borderCn: string;
};

/**
 * One row of on/off pills for a "Kanji to include" filter. An empty
 * selection means every value (as the deck filter reads it), so it shows
 * all pills on; the last pill left on can't be turned off.
 */
export const FilterPills = <V extends string>({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: PillOption<V>[];
  selected: V[];
  onChange: (values: V[]) => void;
}) => {
  const on = new Set(
    selected.length > 0 ? selected : options.map((o) => o.value)
  );
  const toggle = (value: V) => {
    const next = options
      .map((o) => o.value)
      .filter((v) => (v === value ? !on.has(v) : on.has(v)));
    if (next.length === 0) return;
    onChange(next);
  };

  return (
    <fieldset className="flex flex-col gap-2 text-left">
      <legend className="pb-2 text-sm font-semibold">{label}</legend>
      <div className="flex gap-1">
        {options.map(({ value, label: name, shortLabel, dotCn, borderCn }) => {
          const pressed = on.has(value);
          return (
            <button
              key={value}
              type="button"
              aria-pressed={pressed}
              aria-label={name}
              onClick={() => toggle(value)}
              className={cn(
                "relative flex items-center justify-center flex-1 gap-1 px-2 py-1 text-xs font-bold border rounded-xl transition-colors",
                pressed
                  ? "text-foreground border-transparent"
                  : "text-muted-foreground border-foreground/15 hover:text-foreground"
              )}
            >
              {pressed && (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-0 opacity-15 rounded-[inherit]",
                      dotCn
                    )}
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -inset-px border opacity-60 rounded-[inherit]",
                      borderCn
                    )}
                  />
                </>
              )}
              <span
                aria-hidden
                className={cn("relative rounded-full size-1.5 shrink-0", dotCn)}
              />
              <span
                className={cn(
                  "relative",
                  shortLabel === "~" && "text-sm font-black leading-none"
                )}
              >
                {shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
