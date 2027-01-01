import type { ReviewPileItemView } from "engine-contract";
import { GenericPopover } from "@/components/common/GenericPopover";
import { InfoIcon } from "@/components/icons";
import { MeasureLegendContent } from "@/components/screens/MasteryScreen/MeasureIntro";
import { getBandFillCn } from "@/lib/engine/mastery-colors";
import { NEW_LABEL } from "@/lib/engine/mastery-heatmap-metrics";
import { itemBand, MASTERY_LEVEL_LABELS } from "@/lib/engine/mastery-metrics";
import { cn } from "@/lib/utils";

/**
 * A pill "● Fresh ⓘ" with a review-pile kanji's combined mastery (the lowest
 * of its cards) in its /mastery color, "New" until every card is reviewed.
 * Tapping it opens the same legend as /mastery's, so the color and name can be
 * read.
 */
export const CombinedMasteryBadge = ({
  item,
  className,
}: {
  item: ReviewPileItemView;
  /** E.g. the margins around it. */
  className?: string;
}) => {
  const band = itemBand(item, "combined", "mastery", Date.now());
  const label = band == null ? NEW_LABEL : MASTERY_LEVEL_LABELS[band];
  return (
    <GenericPopover
      trigger={
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold transition-colors border rounded-full whitespace-nowrap hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-3 rounded-full border border-foreground/40",
              getBandFillCn("mastery", band)
            )}
          />
          <span className="sr-only">Mastery:</span>
          {label}
          <InfoIcon aria-hidden size={12} className="text-muted-foreground" />
        </button>
      }
      content={
        <MeasureLegendContent measure="mastery" combined title="Mastery" />
      }
    />
  );
};
