import { cn } from "@/lib/utils";

export const RadioRow = <V extends string | number>({
  name,
  value,
  current,
  label,
  description,
  onChange,
}: {
  name: string;
  value: V;
  current: V;
  label: string;
  /** A muted line under a bold label, for choices that need explaining. */
  description?: string;
  onChange: (value: V) => void;
}) => (
  <label
    className={cn(
      "flex gap-2 pr-4 text-sm cursor-pointer",
      description ? "items-start" : "items-center"
    )}
  >
    <input
      type="radio"
      name={name}
      value={value}
      checked={current === value}
      onChange={() => onChange(value)}
      className={cn("accent-primary", description && "mt-1")}
    />
    {description ? (
      <span className="flex flex-col">
        <span className="font-bold">{label}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </span>
    ) : (
      label
    )}
  </label>
);
