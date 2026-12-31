import { FreqCategory, freqCategoryCn } from "@/lib/freq/freq-category";
import { FreqSquare } from "./freq/FreqSquare";

const ALL_LEVELS: readonly FreqCategory[] = [0, 1, 2, 3, 4];

/** Opacity-gradient legend (e.g. "Less…More", "Slow…Fast") for any heatmap. */
export const GradientLegend = ({
  lessLabel = "Less",
  moreLabel = "More",
  levels = ALL_LEVELS,
}: {
  lessLabel?: string;
  moreLabel?: string;
  /** The shades the heatmap uses; every one by default. */
  levels?: readonly FreqCategory[];
} = {}) => {
  return (
    <div
      className="flex items-center w-full my-3 space-x-1 animate-fade-in"
      key={lessLabel + moreLabel + levels.join("")}
    >
      <div className="text-xs">{lessLabel}</div>
      {levels.map((level) => (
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
