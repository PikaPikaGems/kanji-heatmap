import type { ReactNode } from "react";
import { SquarePlus, type LucideIcon } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import { InfoIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { formatCompactCount, formatRawCount } from "@/lib/format-count";

/** A count; at 1,000 and over it shows abbreviated, with the exact count on hover. */
export const StatValue = ({
  display,
  raw,
  abbreviated,
  className,
}: {
  display: string;
  raw: string;
  abbreviated: boolean;
  className?: string;
}) => {
  const valueClassName = cn(
    "text-lg font-extrabold leading-none tabular-nums",
    className
  );

  if (!abbreviated) {
    return <div className={valueClassName}>{display}</div>;
  }

  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          className={cn(
            valueClassName,
            "cursor-help rounded-sm outline-none",
            "underline decoration-dotted decoration-foreground/30 underline-offset-2",
            "hover:decoration-foreground/60",
            "focus-visible:ring-2 focus-visible:ring-ring"
          )}
          aria-label={`${raw} (${display})`}
        >
          {display}
        </button>
      </HoverCardTrigger>
      <HoverCardContent
        side="top"
        className="w-auto px-3 py-1.5 text-sm font-extrabold tabular-nums"
      >
        {raw}
      </HoverCardContent>
    </HoverCard>
  );
};

export type OverviewCaptionProps = {
  Icon: LucideIcon;
  label: string;
  value: string;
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
  period: string;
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

export type StatCount = {
  value: number;
  /** e.g. "Days", "Rounds", "Batches", "Sessions". */
  unit: string;
  /** Shown when the value is exactly 1, e.g. "Day", "Batch". */
  unitSingular: string;
};

/** One count: the number, then its unit. The primary count stands out. */
const StatCountItem = ({
  value,
  unit,
  unitSingular,
  primary,
}: StatCount & { primary: boolean }) => (
  <div className="flex items-baseline gap-1.5 min-w-0">
    <StatValue
      display={formatCompactCount(value)}
      raw={formatRawCount(value)}
      abbreviated={value >= 1000}
      className={
        primary
          ? "text-[1.75rem] text-foreground"
          : "text-lg font-semibold text-foreground/60"
      }
    />
    <span
      className={cn(
        "font-bold uppercase tracking-wider text-muted-foreground",
        primary ? "text-xs" : "text-[10px]"
      )}
    >
      {value === 1 ? unitSingular : unit}
    </span>
  </div>
);

/** One activity's counts (days, rounds…) under its icon and name. */
export const ActivityStatCard = ({
  title,
  Icon,
  counts,
}: {
  /** Activity name, e.g. "Speed Katakana". */
  title: string;
  Icon: LucideIcon;
  /**
   * The first count (e.g. days) is the most prominent; when it is 0 the
   * whole card is dimmed.
   */
  counts: StatCount[];
}) => (
  <div
    className={cn(
      "flex flex-col w-full min-w-0 gap-2 px-2.5 py-2 text-left border rounded-xl border-foreground/5 bg-muted/10 sm:px-3 sm:py-2.5",
      counts[0]?.value === 0 && "opacity-40"
    )}
  >
    <div className="flex items-center min-w-0 gap-2">
      <div className="flex items-center justify-center border rounded-lg size-7 shrink-0 border-foreground/10 bg-background text-foreground/65">
        <Icon className="size-3.5" aria-hidden />
      </div>
      <div className="text-xs leading-tight line-clamp-2">{title}</div>
    </div>
    <div className="flex flex-wrap items-baseline pl-0.5 gap-x-4 gap-y-1">
      {counts.map((count, i) => (
        <StatCountItem key={count.unit} {...count} primary={i === 0} />
      ))}
    </div>
  </div>
);

/** Stands in for an ActivityStatCard while its counts load. */
export const ActivityStatCardSkeleton = () => (
  <div className="flex flex-col w-full min-w-0 gap-2 px-2.5 py-2 border rounded-xl border-foreground/5 bg-muted/10 animate-pulse sm:px-3 sm:py-2.5">
    <div className="flex items-center min-w-0 gap-2">
      <div className="rounded-lg size-7 shrink-0 bg-muted" />
      <div className="w-24 h-3 rounded-full bg-muted" />
    </div>
    <div className="flex flex-wrap items-baseline pl-0.5 gap-x-4 gap-y-1">
      <div className="w-14 h-7 rounded-lg bg-muted" />
      <div className="h-[18px] w-16 rounded-lg bg-muted" />
    </div>
  </div>
);
