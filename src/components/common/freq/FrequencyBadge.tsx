import { ReactNode } from "react";
import { GenericPopover } from "@/components/common/GenericPopover";
import { FrequencyBadgeFace } from "@/components/common/freq/FrequencyBadgeFace";
import type { FreqBadgeStyle } from "@/hooks/use-freq-badge-style";

/**
 * One frequency source: a small logo and its rank, in the heat color of the
 * rank (FrequencyBadgeFace). The source's name is in the label, tooltip and
 * popover.
 */
export const FrequencyBadge = ({
  variant,
  label,
  icon,
  rank,
  content,
}: {
  variant: FreqBadgeStyle;
  label: string;
  icon: ReactNode;
  rank?: number | null;
  content: ReactNode;
}) => {
  if (rank == null || rank < 1) {
    return null;
  }

  return (
    <GenericPopover
      trigger={
        <button
          aria-label={`${label} rank ${rank}`}
          title={label}
          className="flex group focus:outline-none"
        >
          <FrequencyBadgeFace variant={variant} icon={icon} rank={rank} />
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
