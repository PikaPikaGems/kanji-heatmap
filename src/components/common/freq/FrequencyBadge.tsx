import { ReactNode } from "react";
import { getFreqCnByRank } from "@/lib/freq/freq-category";
import { GenericPopover } from "@/components/common/GenericPopover";
import { badgeCnOutline } from "@/components/ui/badge-utils";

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
          className={`${badgeCnOutline} h-6 justify-center gap-1 text-nowrap m-1 text-xs hover:bg-neon-accent hover:text-black`}
        >
          <span className={`block h-3 w-3 ${getFreqCnByRank(rank)}`} />
          {icon}
          <span className="font-normal !text-xs">{rank}</span>
        </button>
      }
      content={
        <div className="px-4 py-3 w-64">
          <div className="px-3 text-sm font-bold">{label}</div>
          {content}
        </div>
      }
    />
  );
};
