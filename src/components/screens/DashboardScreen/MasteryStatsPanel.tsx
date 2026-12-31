import { type ReactNode, useState } from "react";
import type { CardType, ReviewSummary } from "engine-contract";
import type { LucideIcon } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  ACTIVITY_KIND_OF_CARD_TYPE,
  type ActivityStats,
  combinedRatings,
  type DayRatings,
  totalRatings,
} from "@/lib/activity";
import { ALL_CARD_TYPES, CARD_TYPE_LABELS } from "@/lib/engine/card-types";
import { formatCompactCount, formatRawCount } from "@/lib/format-count";
import { GAME_ICONS } from "@/lib/pages/nav-links";
import { cn } from "@/lib/utils";
import { cnPanelHeader } from "./panel-header";
import { RatingsBar, RatingsBreakdown } from "./ReviewRatings";
import { StatValue } from "./StatValue";

/** The menus' icon for each skill. */
const CARD_TYPE_ICONS: Record<CardType, LucideIcon> = {
  writing: GAME_ICONS.writingMastery,
  reading: GAME_ICONS.readingMastery,
  secondaryReading: GAME_ICONS.readingMastery,
};

/** The panel's frame and its "Kanji Mastery ⭐️" header, like the games table. */
const PanelShell = ({
  children,
  footer,
}: {
  children: ReactNode;
  /** A centered row under the skills, over a dotted line. */
  footer: ReactNode;
}) => (
  <div className="flex flex-col h-full min-w-0 px-3 py-1.5 border rounded-xl border-foreground/5 bg-muted/10">
    <h3 className={cn(cnPanelHeader, "flex items-center shrink-0")}>
      Kanji Mastery ⭐️
    </h3>
    {children}
    <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 pt-3.5 pb-2.5 mt-3 border-t border-dotted border-foreground/20">
      {footer}
    </div>
  </div>
);

/** A number that stands out, then its small unit. */
const Count = ({
  value,
  unit,
  unitSingular,
  className,
  unitClassName,
}: {
  value: number;
  unit: string;
  unitSingular: string;
  className?: string;
  unitClassName?: string;
}) => (
  <span className={cn("flex items-baseline justify-end gap-1", className)}>
    <StatValue
      display={formatCompactCount(value)}
      raw={formatRawCount(value)}
      abbreviated={value >= 1000}
      className="text-base leading-none"
    />
    <span
      className={cn(
        "text-[10px] text-left text-muted-foreground",
        unitClassName
      )}
    >
      {value === 1 ? unitSingular : unit}
    </span>
  </span>
);

/**
 * One skill (or all three): its name, days and reviews over the bar of how
 * its reviews were rated. Tapping the bar or the name opens the breakdown.
 * Dimmed when it has no reviews.
 */
const SkillRow = ({
  label,
  Icon,
  days,
  ratings,
}: {
  label: string;
  Icon?: LucideIcon;
  /** Left out for Combined: skills' days overlap, so they can't be added. */
  days?: number;
  ratings: ReviewSummary;
}) => {
  const [open, setOpen] = useState(false);
  const total = totalRatings(ratings);
  const title = `${label} review ratings`;

  return (
    <div className={cn("text-xs", total === 0 && "opacity-40")}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 font-bold text-left rounded-sm whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
          {label}
        </button>
        <span className="flex items-baseline gap-2.5">
          {days !== undefined && (
            <Count
              value={days}
              unit="days"
              unitSingular="day"
              unitClassName="min-w-6"
            />
          )}
          <Count
            value={total}
            unit="reviews"
            unitSingular="review"
            className="min-w-[4.75rem]"
            unitClassName="min-w-9"
          />
        </span>
      </div>
      <GenericPopover
        open={open}
        onOpenChange={setOpen}
        focusOnOpen={false}
        trigger={
          <button
            type="button"
            aria-label={`${title}: breakdown`}
            className="block w-full py-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RatingsBar ratings={ratings} />
          </button>
        }
        content={<RatingsBreakdown title={title} ratings={ratings} />}
      />
    </div>
  );
};

const SKILLS_CN =
  "flex flex-col justify-around grow divide-y divide-dotted divide-foreground/15";

/**
 * The three mastery skills and Combined, each with its days, reviews and
 * ratings bar, over the captions (`footer`). The same on every screen size.
 */
export const MasteryStatsPanel = ({
  stats,
  ratings,
  footer,
}: {
  stats: ActivityStats;
  ratings: DayRatings;
  footer: ReactNode;
}) => {
  const combined = combinedRatings(ratings);
  return (
    <PanelShell footer={footer}>
      <div className={SKILLS_CN}>
        {ALL_CARD_TYPES.map((cardType) => (
          <div key={cardType} className="pt-2.5 pb-0.5">
            <SkillRow
              label={CARD_TYPE_LABELS[cardType]}
              Icon={CARD_TYPE_ICONS[cardType]}
              days={stats.kinds[ACTIVITY_KIND_OF_CARD_TYPE[cardType]].days}
              ratings={ratings[cardType]}
            />
          </div>
        ))}
      </div>
      <div
        className={cn(
          "px-3 pt-2.5 pb-1 mt-1 border rounded-xl",
          totalRatings(combined) === 0
            ? "border-dashed border-foreground/20"
            : "border-lime-500"
        )}
      >
        <SkillRow label="Combined 🔥" ratings={combined} />
      </div>
    </PanelShell>
  );
};

const SkillRowSkeleton = () => (
  <div className="animate-pulse">
    <div className="flex items-center justify-between h-4">
      <div className="w-20 h-3 rounded-full bg-muted" />
      <div className="w-28 h-3 rounded-full bg-muted" />
    </div>
    <div className="h-1 my-2 rounded-full bg-muted" />
  </div>
);

/** The panel with pulsing placeholders, while the counts load. */
export const MasteryStatsPanelSkeleton = ({
  footer,
}: {
  footer: ReactNode;
}) => (
  <PanelShell footer={footer}>
    <div className={SKILLS_CN}>
      {ALL_CARD_TYPES.map((cardType) => (
        <div key={cardType} className="pt-2.5 pb-0.5">
          <SkillRowSkeleton />
        </div>
      ))}
    </div>
    <div className="px-3 pt-2.5 pb-1 mt-1 border border-dashed rounded-xl border-foreground/20">
      <SkillRowSkeleton />
    </div>
  </PanelShell>
);
