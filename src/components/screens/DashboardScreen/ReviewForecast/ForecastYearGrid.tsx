import {
  type DateRange,
  formatActivityDay,
  getActivityLevel,
} from "@/lib/activity";
import {
  CALENDAR_CELL_PX,
  CalendarWeeksGrid,
  LoadingDayCell,
} from "../CalendarWeeksGrid";
import { heatmapFillCn } from "../heatmap-fill";
import { HeatmapCell } from "../HeatmapGrid";
import { ForecastDayDetail } from "./ForecastDayDetail";
import {
  busyDayCount,
  countsOn,
  dayName,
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
}: {
  range: DateRange;
  todayKey: string;
  forecast: ReviewForecast;
  shown: ShownCardTypes;
}) => {
  const busy = busyDayCount(forecast, range, shown);

  return (
    <CalendarWeeksGrid
      range={range}
      renderDay={(dateKey) => {
        const total = totalShown(countsOn(forecast, dateKey), shown);
        return (
          <HeatmapCell
            cellPx={CALENDAR_CELL_PX}
            fillCn={heatmapFillCn(
              getActivityLevel(total, busy),
              dateKey === todayKey
            )}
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
export const ForecastYearGridSkeleton = ({ range }: { range: DateRange }) => (
  <CalendarWeeksGrid range={range} renderDay={() => <LoadingDayCell />} />
);
