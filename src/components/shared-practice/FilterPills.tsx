import { cn } from "@/lib/utils";

type PillOption<V extends string> = {
  value: V;
  /** Full name, for screen readers ("Grade 1", "Not in JLPT"). */
  label: string;
  /** What the pill shows ("1", "Other"). */
  shortLabel: string;
  /** The level's color dot class, e.g. "bg-green-500". */
  dotCn: string;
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
      <div className="flex gap-1 p-1 border rounded-xl bg-muted/30 border-foreground/10">
        {options.map(({ value, label: name, shortLabel, dotCn }) => {
          const pressed = on.has(value);
          return (
            <button
              key={value}
              type="button"
              aria-pressed={pressed}
              aria-label={name}
              onClick={() => toggle(value)}
              className={cn(
                "flex items-center justify-center flex-auto gap-1.5 h-8 px-1.5 text-xs font-bold rounded-lg transition-colors",
                pressed
                  ? "bg-background text-foreground shadow-sm ring-1 ring-foreground/15"
                  : "text-muted-foreground/70 hover:text-foreground"
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "rounded-full size-2 shrink-0",
                  pressed ? dotCn : "bg-muted-foreground/30"
                )}
              />
              {shortLabel}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
