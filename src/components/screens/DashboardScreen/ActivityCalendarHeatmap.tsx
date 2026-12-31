import {
  ActivityByDay,
  ActivityKindFilters,
  buildCalendarWeeks,
  buildMonthHalfColumns,
  DateRange,
  durationOptionLabel,
  filterRatings,
  getDurationRange,
  maxDayTotalInRange,
  monthLabelsForWeeks,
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
        columns={buildMonthHalfColumns(range)}
        byDay={byDay}
        ratingsByDay={ratingsByDay}
        filters={filters}
        maxN={maxN}
      />
    );
  }

  const weeks = buildCalendarWeeks(range);
  return (
    <CalendarGrid
      weeks={weeks}
      monthLabels={monthLabelsForWeeks(weeks, "japanese-numbers")}
      byDay={byDay}
      ratingsByDay={ratingsByDay}
      filters={filters}
      maxN={maxN}
    />
  );
};

const ActivityCalendarHeatmapBody = () => {
  const [{ duration, filters, vertical }, setSetting] =
    useActivityHeatmapSettings();

  const range = getDurationRange(duration);
  const snapshot = useDailySummaries(range);
  const summaries = useLiveOrEmpty(snapshotValue(snapshot), []);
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
