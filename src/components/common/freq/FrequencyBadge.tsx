import { ReactNode } from "react";
import { getFreqCnByRank } from "@/lib/freq/freq-category";
import { GenericPopover } from "@/components/common/GenericPopover";
import { badgeCnOutline } from "@/components/ui/badge-utils";
import { cn } from "@/lib/utils";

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

  return (
    <GenericPopover
      trigger={
        <button
          aria-label={`${label} rank ${rank}`}
          title={label}
          className={cn(
            badgeCnOutline,
            "h-6 justify-center gap-1 px-2 text-nowrap m-1 text-xs hover:bg-neon-accent hover:text-black"
          )}
        >
          <span
            className={`block h-2.5 w-2.5 rounded-[3px] ${getFreqCnByRank(rank)}`}
          />
          {icon}
          <span className="font-medium tabular-nums !text-xs">{rank}</span>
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
