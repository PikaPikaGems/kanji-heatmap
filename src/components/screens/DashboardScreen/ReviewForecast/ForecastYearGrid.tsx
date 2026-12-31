import { type DateRange, formatActivityDay } from "@/lib/activity";
import { CalendarMonthsGrid } from "../CalendarMonthsGrid";
import {
  CALENDAR_CELL_PX,
  CalendarWeeksGrid,
  LoadingDayCell,
} from "../CalendarWeeksGrid";
import { heatmapFillCn } from "../heatmap-fill";
import { HeatmapCell } from "../HeatmapGrid";
import { ForecastDayDetail } from "./ForecastDayDetail";
import {
  countsOn,
  dayName,
  forecastLeveler,
  type ForecastScale,
  type ReviewForecast,
  reviewsLabel,
  type ShownCardTypes,
  totalShown,
} from "./forecast";

/** The Activity Heatmap's calendar, looking ahead: scheduled reviews per day. */
export const ForecastYearGrid = ({
  range,
  todayKey,
  forecast,
  shown,
  compact,
  scale,
}: {
  range: DateRange;
  todayKey: string;
  forecast: ReviewForecast;
  shown: ShownCardTypes;
  compact: boolean;
  scale: ForecastScale;
}) => {
  const levelOf = forecastLeveler(scale, forecast, range, shown);
  const Calendar = compact ? CalendarMonthsGrid : CalendarWeeksGrid;

  return (
    <Calendar
      range={range}
      renderDay={(dateKey) => {
        const total = totalShown(countsOn(forecast, dateKey), shown);
        return (
          <HeatmapCell
            cellPx={CALENDAR_CELL_PX}
            fillCn={heatmapFillCn(levelOf(total), dateKey === todayKey)}
            label={`${dayName(dateKey, todayKey)}, ${formatActivityDay(dateKey)}: ${reviewsLabel(total)}`}
            detail={
              <ForecastDayDetail
                dateKey={dateKey}
                todayKey={todayKey}
                forecast={forecast}
                shown={shown}
              />
            }
          />
        );
      }}
    />
  );
};

/** The same calendar with pulsing squares, while the pile loads. */
export const ForecastYearGridSkeleton = ({
  range,
  compact,
}: {
  range: DateRange;
  compact: boolean;
}) => {
  const Calendar = compact ? CalendarMonthsGrid : CalendarWeeksGrid;
  return <Calendar range={range} renderDay={() => <LoadingDayCell />} />;
};
