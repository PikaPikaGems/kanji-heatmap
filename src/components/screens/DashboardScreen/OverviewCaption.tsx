import type { ReactNode } from "react";
import { SquarePlus, type LucideIcon } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import { InfoIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { formatRawCount } from "@/lib/format-count";

export type OverviewCaptionProps = {
  Icon: LucideIcon;
  label: string;
  value: ReactNode;
  /** Muted text after the value, e.g. the period it covers. */
  note?: string;
  /** What the number means, behind an ⓘ after the value. */
  info?: ReactNode;
  /** Overrides the default size or color, e.g. "text-xs". */
  className?: string;
};

export const OverviewCaption = ({
  Icon,
  label,
  value,
  note,
  info,
  className,
}: OverviewCaptionProps) => (
  <div
    className={cn(
      "flex items-center justify-center gap-2 text-sm text-muted-foreground",
      className
    )}
  >
    <Icon className="size-4 shrink-0" aria-hidden />
    <span>
      {label}: <span className="font-bold text-foreground">{value}</span>
      {note && <> ({note})</>}
    </span>
    {info && (
      <GenericPopover
        trigger={
          <button
            type="button"
            aria-label={`About ${label}`}
            className="rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <InfoIcon className="size-3.5" aria-hidden />
          </button>
        }
        content={
          <p className="px-4 py-3 text-xs text-left w-60 text-pretty">{info}</p>
        }
      />
    )}
  </div>
);

/** "Items added" over a period, with its ⓘ: what counts as an addition. */
export const ItemsAddedCaption = ({
  count,
  period,
}: {
  count: number;
  /** The period the count covers, in brackets; none for all time. */
  period?: string;
}) => (
  <OverviewCaption
    Icon={SquarePlus}
    label="Items added"
    value={formatRawCount(count)}
    note={period}
    className="text-xs"
    info="Each time a kanji goes into your review pile with its words. Removing a kanji and adding it back counts as 2."
  />
);

/** Stands in for an OverviewCaption while its value loads. */
export const OverviewCaptionSkeleton = () => (
  <div className="flex justify-center">
    <div className="w-40 h-5 rounded-full bg-muted animate-pulse" />
  </div>
);
