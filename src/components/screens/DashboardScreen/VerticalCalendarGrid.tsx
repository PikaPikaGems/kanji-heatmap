import {
  ActivityByDay,
  ActivityKindFilters,
  type DateRange,
  type RatingsByDay,
  toLocalDateKey,
} from "@/lib/activity";
import { CalendarDayCell } from "./CalendarGrid";
import { CalendarMonthsGrid } from "./CalendarMonthsGrid";

/** The compact activity calendar: two columns per month. */
export const VerticalCalendarGrid = ({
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
    <CalendarMonthsGrid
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
