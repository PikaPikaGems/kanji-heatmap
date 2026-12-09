import { ReactNode } from "react";
import { freqCategoryCn, getFreqCategory } from "@/lib/freq/freq-category";
import { GenericPopover } from "@/components/common/GenericPopover";
import { badgeCnOutline } from "@/components/ui/badge-utils";
import { cn } from "@/lib/utils";

/**
 * One frequency source: a small logo and its rank on a chip filled with the
 * rank's heatmap color. The source's name is in the label, tooltip and popover.
 */
export const FrequencyBadge = ({
  label,
  icon,
  rank,
  content,
}: {
  label: string;
  icon: ReactNode;
  rank?: number | null;
  content: ReactNode;
}) => {
  if (rank == null || rank < 1) {
    return null;
  }

  const category = getFreqCategory(rank);

  return (
    <GenericPopover
      trigger={
        <button
          aria-label={`${label} rank ${rank}`}
          title={label}
          className={cn(
            badgeCnOutline,
            "relative h-6 m-1 pl-[7px] pr-2 overflow-hidden text-nowrap border-foreground/15 hover:ring-2 hover:ring-neon-accent",
            // The rarest ranks have no fill, so a dashed outline marks them.
            category === 0 && "border-dashed border-foreground/40"
          )}
        >
          <span className={cn("absolute inset-0", freqCategoryCn[category])} />
          <span
            className={cn(
              // A small, dimmed logo: the rank is what the badge is for.
              "relative flex items-center gap-1 [&_svg]:size-2.5 [&_svg]:opacity-75",
              category >= 3 ? "text-white" : "text-foreground"
            )}
          >
            {icon}
            <span className="font-bold tabular-nums !text-xs">{rank}</span>
          </span>
        </button>
      }
      content={
        <div className="px-4 py-3 w-64">
          <div className="flex items-center gap-1.5 px-3 text-sm font-bold">
            {icon}
            {label}
          </div>
          {content}
        </div>
      }
    />
  );
};
