import { FreqCategory, freqCategoryCn } from "@/lib/freq/freq-category";
import { FreqSquare } from "./freq/FreqSquare";

const ALL_LEVELS: readonly FreqCategory[] = [0, 1, 2, 3, 4];

/** Opacity-gradient legend (e.g. "Less…More", "Slow…Fast") for any heatmap. */
export const GradientLegend = ({
  lessLabel = "Less",
  moreLabel = "More",
}: {
  lessLabel?: string;
  moreLabel?: string;
} = {}) => {
  return (
    <div
      className="flex items-center w-full my-3 space-x-1 animate-fade-in"
      key={lessLabel + moreLabel}
    >
      <div className="text-xs">{lessLabel}</div>
      {ALL_LEVELS.map((level) => (
        <FreqSquare
          key={level}
          srOnly={level.toString()}
          cn={freqCategoryCn[level]}
        />
      ))}
      <div className="text-xs">{moreLabel}</div>
    </div>
  );
};
