import type { ReviewSummary } from "engine-contract";
import { LegendDot } from "@/components/common/StackedBar";
import { RATING_FILL } from "@/components/shared-practice/rating-border";
import { RATING_LABELS, RATINGS } from "@/lib/activity";
import { cn } from "@/lib/utils";

/** "● 3 ● 4 ● 11 ● 1": how often a card was rated each way. */
export const RatingCounts = ({ ratings }: { ratings: ReviewSummary }) => (
  <span className="inline-flex flex-wrap gap-x-2">
    {RATINGS.map((rating) => (
      <span key={rating} className="inline-flex items-center gap-1">
        <LegendDot className={RATING_FILL[rating]} />
        <span className="sr-only">{RATING_LABELS[rating]}:</span>
        {ratings[rating] ?? 0}
      </span>
    ))}
  </span>
);

/** Which color is which rating. */
export const RatingsLegend = ({ className }: { className?: string }) => (
  <ul
    className={cn(
      "flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground",
      className
    )}
  >
    {RATINGS.map((rating) => (
      <li key={rating} className="inline-flex items-center gap-1.5">
        <LegendDot className={RATING_FILL[rating]} />
        {RATING_LABELS[rating]}
      </li>
    ))}
  </ul>
);
