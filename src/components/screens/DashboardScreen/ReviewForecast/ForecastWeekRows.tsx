import { GenericPopover } from "@/components/common/GenericPopover";
import { Progress } from "@/components/ui/progress";
import { formatActivityDay } from "@/lib/activity";
import { formatRawCount } from "@/lib/format-count";
import { ForecastDayDetail } from "./ForecastDayDetail";
import {
  countsOn,
  dayKanji,
  dayName,
  forecastBar,
  type ForecastScale,
  type ReviewForecast,
  reviewsLabel,
  type ShownCardTypes,
  totalShown,
} from "./forecast";

const ROW_CN = "flex items-center w-full py-1 border-b last:border-b-0";

/**
 * A row per day, like the Bookmarks rows: the day, a thin bar on the
 * chosen scale, and its count. Tapping a row opens the day.
 */
export const ForecastWeekRows = ({
  days,
  todayKey,
  forecast,
  shown,
  scale,
}: {
  /** From today on. */
  days: readonly string[];
  todayKey: string;
  forecast: ReviewForecast;
  shown: ShownCardTypes;
  scale: ForecastScale;
}) => {
  const totals = days.map((key) => totalShown(countsOn(forecast, key), shown));
  const busiest = Math.max(...totals);
  const bars = totals.map((total) => forecastBar(scale, total, busiest));

  return (
    <div>
      {days.map((dateKey, i) => (
        <GenericPopover
          key={dateKey}
          focusOnOpen={false}
          contentClassName="w-56 p-3"
          trigger={
            <button
              type="button"
              aria-label={`${dayName(dateKey, todayKey)}, ${formatActivityDay(dateKey)}: ${reviewsLabel(totals[i])}`}
              className={`${ROW_CN} text-xs font-extrabold text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
            >
              <span lang="ja" className="w-10 pl-2 shrink-0 whitespace-nowrap">
                {dayKanji(dateKey, todayKey)}
              </span>
              <Progress
                aria-hidden
                className="h-1 bg-transparent"
                value={bars[i].percent}
                primitiveCn={
                  bars[i].over
                    ? "bg-lime-500"
                    : "background-theme-color-with-opacity-100"
                }
              />
              <span className="pr-1 min-w-10 shrink-0 text-end tabular-nums">
                {formatRawCount(totals[i])}
              </span>
            </button>
          }
          content={
            <ForecastDayDetail
              dateKey={dateKey}
              todayKey={todayKey}
              forecast={forecast}
              shown={shown}
            />
          }
        />
      ))}
    </div>
  );
};

/** The same rows with pulsing placeholders, while the pile loads. */
export const ForecastWeekRowsSkeleton = ({
  days,
}: {
  days: readonly string[];
}) => (
  <div>
    {days.map((dateKey) => (
      <div key={dateKey} className={ROW_CN}>
        <div className="flex items-center w-full h-4 pl-2">
          <div className="w-full h-1 rounded-full bg-muted animate-pulse" />
        </div>
      </div>
    ))}
  </div>
);
