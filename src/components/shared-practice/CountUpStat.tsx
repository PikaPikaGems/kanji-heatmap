import { useCountUp } from "./use-count-up";

/** A single count-up stat tile (big number + optional unit + label). */
export const Stat = ({
  value,
  unit,
  label,
}: {
  value: number;
  unit: string;
  label: string;
}) => {
  const animated = useCountUp(value);
  return (
    <div className="flex flex-col items-center gap-1 animate-practice-tile-in">
      <div className="text-5xl font-bold tabular-nums sm:text-6xl">
        {animated}
        {unit ? (
          <span className="ml-1 text-2xl font-semibold text-muted-foreground">
            {unit}
          </span>
        ) : null}
      </div>
      <div className="text-xs font-bold uppercase text-muted-foreground">
        {label}
      </div>
    </div>
  );
};
