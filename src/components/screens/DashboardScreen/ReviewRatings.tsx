import type { ReviewSummary } from "engine-contract";
import { LegendDot, StackedBar } from "@/components/common/StackedBar";
import { RATING_FILL } from "@/components/shared-practice/rating-border";
import { RATING_LABELS, RATINGS, totalRatings } from "@/lib/activity";
import { formatRawCount, formatShare } from "@/lib/format-count";

/** Forgot / Hard / Good / Easy as one StackedBar; empty when nothing was rated. */
export const RatingsBar = ({ ratings }: { ratings: ReviewSummary }) => (
  <StackedBar
    total={totalRatings(ratings)}
    segments={RATINGS.map((rating) => ({
      key: rating,
      value: ratings[rating] ?? 0,
      cn: RATING_FILL[rating],
    }))}
  />
);

/** Each rating's share after its color dot: "● 12% forgot  ● 30% hard …". */
export const RatingsLine = ({ ratings }: { ratings: ReviewSummary }) => {
  const total = totalRatings(ratings);
  return (
    <ul className="flex flex-wrap justify-center gap-x-2.5 gap-y-0.5 text-[10px] text-muted-foreground tabular-nums">
      {RATINGS.map((rating) => (
        <li key={rating} className="inline-flex items-center gap-1">
          <LegendDot className={RATING_FILL[rating]} />
          <span>
            <span className="font-bold text-foreground">
              {formatShare(ratings[rating] ?? 0, total)}
            </span>{" "}
            {RATING_LABELS[rating].toLowerCase()}
          </span>
        </li>
      ))}
    </ul>
  );
};

/** Every rating as a colored square, its name, its count and its share. */
export const RatingsBreakdown = ({
  title,
  ratings,
}: {
  title: string;
  ratings: ReviewSummary;
}) => {
  const total = totalRatings(ratings);
  return (
    <div className="w-56 px-4 py-3 text-left">
      <p className="mb-2 text-xs font-bold">{title}</p>
      <ul className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-x-2 gap-y-1 text-[11px]">
        {RATINGS.map((rating) => (
          <li key={rating} className="contents">
            <LegendDot className={RATING_FILL[rating]} />
            <span className="font-semibold">{RATING_LABELS[rating]}</span>
            <span className="text-right tabular-nums">
              {formatRawCount(ratings[rating] ?? 0)}
            </span>
            <span className="text-right tabular-nums text-muted-foreground min-w-10">
              {formatShare(ratings[rating] ?? 0, total)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
