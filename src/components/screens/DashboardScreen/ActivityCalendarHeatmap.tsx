import { useState } from "react";
import type { DailySummary } from "engine-contract";
import {
  ActivityByDay,
  ActivityKindFilters,
  DateRange,
  durationOptionLabel,
  filterRatings,
  getDurationRange,
  maxDayTotalInRange,
  ratingsInRange,
  type RatingsByDay,
  summarizeActivityInRange,
  toActivityByDay,
  toRatingsByDay,
} from "@/lib/activity";
import { snapshotValue } from "@/lib/engine/store-cache";
import { useDailySummaries } from "@/hooks/use-activity-summaries";
import { useActivityHeatmapSettings } from "@/hooks/use-activity-heatmap-settings";
import { HeatmapLegendRow } from "./HeatmapLegendRow";
import {
  ActivityCountsGrid,
  ActivityCountsGridSkeleton,
} from "./ActivityCountsGrid";
import { ActivityKindFiltersRow } from "./ActivityKindFiltersRow";
import { DurationNav } from "./DurationNav";
import { CalendarGrid } from "./CalendarGrid";
import { VerticalCalendarGrid } from "./VerticalCalendarGrid";
import { DashboardPanel } from "./DashboardPanel";
import { isQueryFailed } from "./is-query-failed";
import { QueryFallback } from "./QueryFallback";
import { useLiveOrEmpty } from "./use-live-or-empty";

const ActivityHeatmapGrid = ({
  vertical,
  range,
  byDay,
  ratingsByDay,
  filters,
  maxN,
}: {
  vertical: boolean;
  range: DateRange;
  /** null while loading: the same grid with pulsing placeholder squares. */
  byDay: ActivityByDay | null;
  ratingsByDay: RatingsByDay | null;
  filters: ActivityKindFilters;
  maxN: number;
}) => {
  if (vertical) {
    return (
      <VerticalCalendarGrid
        range={range}
        byDay={byDay}
        ratingsByDay={ratingsByDay}
        filters={filters}
        maxN={maxN}
      />
    );
  }

  return (
    <CalendarGrid
      range={range}
      byDay={byDay}
      ratingsByDay={ratingsByDay}
      filters={filters}
      maxN={maxN}
    />
  );
};

const NO_SUMMARIES: DailySummary[] = [];

type LoadedPeriod = { range: DateRange; summaries: DailySummary[] };

/**
 * The period to draw: the one `range` asks for, or the one drawn before it
 * while that loads, so moving between periods swaps the grid in one step.
 * undefined with nothing to draw yet, or when the read failed.
 */
const useShownPeriod = (range: DateRange) => {
  const snapshot = useDailySummaries(range);
  const summaries = useLiveOrEmpty(snapshotValue(snapshot), NO_SUMMARIES);
  const [last, setLast] = useState<LoadedPeriod>();

  // Set while rendering (React's way to remember an earlier value) rather than
  // in an effect, which would draw once more with the old value.
  if (summaries && summaries !== last?.summaries) {
    setLast({ range, summaries });
  }

  let period: LoadedPeriod | undefined;
  if (summaries) {
    period = { range, summaries };
  } else if (last?.summaries !== NO_SUMMARIES && !isQueryFailed(snapshot)) {
    // Not the logged-out zeros: after a login they'd look like lost progress.
    period = last;
  }
  return { snapshot, period };
};

const ActivityCalendarHeatmapBody = () => {
  const [{ duration, filters, vertical }, setSetting] =
    useActivityHeatmapSettings();

  const requestedRange = getDurationRange(duration);
  const { snapshot, period } = useShownPeriod(requestedRange);
  const range = period?.range ?? requestedRange;
  const summaries = period?.summaries;
  const byDay = summaries ? toActivityByDay(summaries) : null;
  const ratingsByDay = summaries ? toRatingsByDay(summaries) : null;
  const stats = byDay && summarizeActivityInRange(byDay, range, filters);

  return (
    <div key={vertical ? "compact" : "wide"} className="animate-fade-in">
      <DurationNav
        value={duration}
        onChange={(next) => setSetting("duration", next)}
      />

      {byDay ? (
        <ActivityHeatmapGrid
          vertical={vertical}
          range={range}
          byDay={byDay}
          ratingsByDay={ratingsByDay}
          filters={filters}
          maxN={maxDayTotalInRange(byDay, range, filters)}
        />
      ) : (
        <QueryFallback
          snapshots={[snapshot]}
          skeleton={
            <ActivityHeatmapGrid
              vertical={vertical}
              range={range}
              byDay={null}
              ratingsByDay={null}
              filters={filters}
              maxN={0}
            />
          }
        />
      )}

      <div className="mt-2">
        <ActivityKindFiltersRow
          filters={filters}
          onChange={(next) => setSetting("filters", next)}
        />
      </div>
      <HeatmapLegendRow
        name="Activity"
        compact={vertical}
        onCompactChange={(v) => setSetting("vertical", v)}
      />

      {/* Nothing under a failed read; its note is shown above. */}
      {(byDay || !isQueryFailed(snapshot)) && (
        <div className="mt-6">
          <p className="mb-3 text-xs tracking-wide text-center text-muted-foreground">
            In this period
          </p>
          {stats && ratingsByDay ? (
            <ActivityCountsGrid
              stats={stats}
              ratings={filterRatings(
                ratingsInRange(ratingsByDay, range),
                filters
              )}
              itemsAdded={
                filters.newKanji
                  ? {
                      count: stats.kinds.newKanji.count,
                      period: durationOptionLabel(duration).toLowerCase(),
                    }
                  : undefined
              }
            />
          ) : (
            <ActivityCountsGridSkeleton />
          )}
        </div>
      )}
    </div>
  );
};

export const ActivityCalendarHeatmap = () => (
  <DashboardPanel title="Activity Heatmap" defaultOpen>
    <ActivityCalendarHeatmapBody />
  </DashboardPanel>
);
