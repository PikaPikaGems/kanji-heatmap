import { CalendarDays } from "lucide-react";
import type { ActivityStats, DayRatings } from "@/lib/activity";
import { formatRawCount } from "@/lib/format-count";
import {
  ItemsAddedCaption,
  OverviewCaption,
  type OverviewCaptionProps,
  OverviewCaptionSkeleton,
} from "./OverviewCaption";
import {
  MasteryStatsPanel,
  MasteryStatsPanelSkeleton,
} from "./MasteryStatsPanel";
import {
  PracticeGamesTable,
  PracticeGamesTableSkeleton,
} from "./PracticeGamesTable";

const GRID_CN = "grid gap-2 sm:gap-3 md:grid-cols-2";

/**
 * The Kanji Mastery panel and the practice games' table: stacked on phones,
 * side by side from `md`. The panel's last row has the days active, the items
 * added and any `captions`.
 */
export const ActivityCountsGrid = ({
  stats,
  ratings,
  itemsAdded,
  captions = [],
}: {
  stats: ActivityStats;
  ratings: DayRatings;
  /** Left out when the activity filters hide new items. */
  itemsAdded?: { count: number; period?: string };
  captions?: OverviewCaptionProps[];
}) => (
  <div className={GRID_CN}>
    <MasteryStatsPanel
      stats={stats}
      ratings={ratings}
      footer={
        <>
          <OverviewCaption
            Icon={CalendarDays}
            label="Days active"
            value={formatRawCount(stats.daysActive)}
            className="text-xs"
          />
          {itemsAdded && <ItemsAddedCaption {...itemsAdded} />}
          {captions.map((caption) => (
            <OverviewCaption
              key={caption.label}
              {...caption}
              className="text-xs"
            />
          ))}
        </>
      }
    />
    <PracticeGamesTable stats={stats} />
  </div>
);

/** The same panel and table as pulsing placeholders. */
export const ActivityCountsGridSkeleton = () => (
  <div className={GRID_CN}>
    <MasteryStatsPanelSkeleton footer={<OverviewCaptionSkeleton />} />
    <PracticeGamesTableSkeleton />
  </div>
);
