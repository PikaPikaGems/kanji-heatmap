import {
  ACTIVITY_KIND_LABELS,
  ALL_ACTIVITY_KINDS,
  ActivityByDay,
  ActivityKindFilters,
  type DateRange,
  dayTotalForFilters,
  formatActivityDay,
  getActivityLevel,
  getDayCounts,
  addRatings,
  EMPTY_DAY_RATINGS,
  type RatingsByDay,
  toLocalDateKey,
  totalRatings,
} from "@/lib/activity";
import { RatingsBar, RatingsLine } from "./ReviewRatings";
import {
  BlankDayCell,
  CALENDAR_CELL_PX,
  CalendarWeeksGrid,
  LoadingDayCell,
} from "./CalendarWeeksGrid";
import { HeatmapCell } from "./HeatmapGrid";
import { heatmapFillCn } from "./heatmap-fill";

type CellProps = {
  dateKey: string | null;
  /** null while the activity is still loading: pulsing placeholder squares. */
  byDay: ActivityByDay | null;
  ratingsByDay: RatingsByDay | null;
  filters: ActivityKindFilters;
  maxN: number;
  todayKey: string;
};

const DayDetail = ({
  dateKey,
  byDay,
  ratingsByDay,
  filters,
  isToday,
}: {
  dateKey: string;
  byDay: ActivityByDay;
  ratingsByDay: RatingsByDay;
  filters: ActivityKindFilters;
  isToday: boolean;
}) => {
  const day = getDayCounts(byDay, dateKey);
  const total = dayTotalForFilters(day, filters);
  // The day's review ratings, for the mastery kinds the filters show.
  const dayRatings = ratingsByDay[dateKey] ?? EMPTY_DAY_RATINGS;
  const ratings = addRatings(
    addRatings(
      filters.readingMastery ? dayRatings.reading : {},
      filters.readingMastery2 ? dayRatings.secondaryReading : {}
    ),
    filters.writingMastery ? dayRatings.writing : {}
  );

  return (
    <div className="space-y-1.5 text-xs">
      {isToday ? <div className="font-extrabold">Today</div> : null}
      <div className="font-extrabold">{formatActivityDay(dateKey)}</div>
      <div className="text-muted-foreground">
        {total === 0
          ? "No activity"
          : `${total} event${total === 1 ? "" : "s"}`}
      </div>
      {ALL_ACTIVITY_KINDS.map((kind) =>
        filters[kind] ? (
          <div key={kind} className="flex justify-between gap-4">
            <span>{ACTIVITY_KIND_LABELS[kind]}</span>
            <span className="font-bold tabular-nums">{day[kind] ?? 0}</span>
          </div>
        ) : null
      )}
      {totalRatings(ratings) > 0 && (
        <div className="pt-1.5 space-y-1 border-t border-dotted">
          <RatingsBar ratings={ratings} />
          <RatingsLine ratings={ratings} />
        </div>
      )}
    </div>
  );
};

export const CalendarDayCell = ({
  dateKey,
  byDay,
  ratingsByDay,
  filters,
  maxN,
  todayKey,
}: CellProps) => {
  if (dateKey == null) return <BlankDayCell />;
  if (byDay == null || ratingsByDay == null) return <LoadingDayCell />;

  const isToday = dateKey === todayKey;
  const n = dayTotalForFilters(getDayCounts(byDay, dateKey), filters);
  const level = getActivityLevel(n, maxN);

  const label = isToday
    ? `Today, ${formatActivityDay(dateKey)}: ${n} events`
    : `${formatActivityDay(dateKey)}: ${n} events`;

  return (
    <HeatmapCell
      cellPx={CALENDAR_CELL_PX}
      fillCn={heatmapFillCn(level, isToday)}
      label={label}
      detail={
        <DayDetail
          dateKey={dateKey}
          byDay={byDay}
          ratingsByDay={ratingsByDay}
          filters={filters}
          isToday={isToday}
        />
      }
    />
  );
};

/** The wide activity calendar: a column per week. */
export const CalendarGrid = ({
  range,
  byDay,
  ratingsByDay,
  filters,
  maxN,
}: {
  range: DateRange;
  byDay: ActivityByDay | null;
  ratingsByDay: RatingsByDay | null;
  filters: ActivityKindFilters;
  maxN: number;
}) => {
  const todayKey = toLocalDateKey();

  return (
    <CalendarWeeksGrid
      range={range}
      renderDay={(dateKey) => (
        <CalendarDayCell
          dateKey={dateKey}
          byDay={byDay}
          ratingsByDay={ratingsByDay}
          filters={filters}
          maxN={maxN}
          todayKey={todayKey}
        />
      )}
    />
  );
};
