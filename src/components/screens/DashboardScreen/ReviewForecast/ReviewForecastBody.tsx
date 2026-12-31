import type { ReactNode } from "react";
import { CalendarClock, Sprout } from "lucide-react";
import type { CardType } from "engine-contract";
import { ShownCheckboxes } from "@/components/common/ShownCheckboxes";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { toLocalDateKey } from "@/lib/activity";
import { ALL_CARD_TYPES, CARD_TYPE_LABELS } from "@/lib/engine/card-types";
import { snapshotValue } from "@/lib/engine/store-cache";
import { useSteadyReviewPile } from "@/lib/engine/use-review-pile";
import { formatRawCount } from "@/lib/format-count";
import { defaultCompact } from "../default-compact";
import { HeatmapLegendRow } from "../HeatmapLegendRow";
import { OverviewCaption, OverviewCaptionSkeleton } from "../OverviewCaption";
import { PeriodHeading } from "../PeriodHeading";
import { QueryFallback } from "../QueryFallback";
import { ScaleOptions } from "../ScaleOptions";
import { useLiveOrEmpty } from "../use-live-or-empty";
import { ForecastWeekRows, ForecastWeekRowsSkeleton } from "./ForecastWeekRows";
import { ForecastYearGrid, ForecastYearGridSkeleton } from "./ForecastYearGrid";
import {
  BAR_SCALE_DETAILS,
  buildForecast,
  countsOn,
  FORECAST_SCALE_LABELS,
  FORECAST_SCALE_LEVELS,
  FORECAST_SCALES,
  type ForecastScale,
  HEATMAP_SCALE_DETAILS,
  type ShownCardTypes,
  totalShown,
  upcomingDays,
  yearAhead,
} from "./forecast";

const SHOWN_TYPES_KEY = "dashboard-forecast-card-types";
const ALL_TYPES_SHOWN: ShownCardTypes = {
  writing: true,
  reading: true,
  secondaryReading: true,
};

const BAR_SETTINGS_KEY = "review-forecast-bars";
type BarSettings = { scale: ForecastScale };
const DEFAULT_BAR_SETTINGS: BarSettings = { scale: "fixed" };

const HEATMAP_SETTINGS_KEY = "review-forecast-heatmap";
type HeatmapSettings = { compact: boolean; scale: ForecastScale };

const TYPE_OPTIONS = ALL_CARD_TYPES.map((key) => ({
  key,
  label: CARD_TYPE_LABELS[key],
}));

/** The two charts under their headings, with the numbers between them. */
const ForecastLayout = ({
  week,
  captions,
  year,
  legend,
}: {
  week: ReactNode;
  captions: ReactNode;
  year: ReactNode;
  legend: ReactNode;
}) => (
  <>
    <PeriodHeading className="mb-2">Next 7 days</PeriodHeading>
    {week}
    <div className="flex flex-wrap justify-center mt-4 gap-x-5 gap-y-2">
      {captions}
    </div>
    <PeriodHeading className="mt-10 mb-3">Next 365 days</PeriodHeading>
    {year}
    {legend}
  </>
);

export const ReviewForecastBody = () => {
  const snapshot = useSteadyReviewPile();
  const pile = useLiveOrEmpty(snapshotValue(snapshot), []);
  const [shown, setShown] = useLocalStorage<ShownCardTypes>(
    SHOWN_TYPES_KEY,
    ALL_TYPES_SHOWN
  );
  const [bars, setBars] = useLocalStorage<BarSettings>(
    BAR_SETTINGS_KEY,
    DEFAULT_BAR_SETTINGS
  );
  const [{ compact, scale }, setHeatmap] = useLocalStorage<HeatmapSettings>(
    HEATMAP_SETTINGS_KEY,
    { compact: defaultCompact(), scale: "fixed" }
  );
  const onShownChange = (checked: CardType[]) => {
    for (const cardType of ALL_CARD_TYPES) {
      setShown(cardType, checked.includes(cardType));
    }
  };

  const todayKey = toLocalDateKey();
  const days = upcomingDays(todayKey, 7);
  const range = yearAhead(todayKey);

  const legend = (
    <HeatmapLegendRow
      name="Review Forecast"
      levels={FORECAST_SCALE_LEVELS[scale]}
      compact={compact}
      onCompactChange={(v) => setHeatmap("compact", v)}
    >
      <div className="space-y-3">
        {" "}
        <ScaleOptions
          title="Heatmap brightness"
          options={FORECAST_SCALES}
          labels={FORECAST_SCALE_LABELS}
          details={HEATMAP_SCALE_DETAILS}
          value={scale}
          onChange={(next) => setHeatmap("scale", next)}
        />
        <div className="pt-3 border-t border-dotted">
          <ScaleOptions
            title="7-day bar length"
            options={FORECAST_SCALES}
            labels={FORECAST_SCALE_LABELS}
            details={BAR_SCALE_DETAILS}
            value={bars.scale}
            onChange={(next) => setBars("scale", next)}
          />
        </div>
      </div>
    </HeatmapLegendRow>
  );

  if (!pile) {
    return (
      <QueryFallback
        snapshots={[snapshot]}
        skeleton={
          <ForecastLayout
            week={<ForecastWeekRowsSkeleton days={days} />}
            captions={<OverviewCaptionSkeleton />}
            year={<ForecastYearGridSkeleton range={range} compact={compact} />}
            legend={legend}
          />
        }
      />
    );
  }

  const forecast = buildForecast(pile, todayKey);
  const weekTotal = days.reduce(
    (sum, key) => sum + totalShown(countsOn(forecast, key), shown),
    0
  );

  return (
    <div className="animate-fade-in">
      <ShownCheckboxes
        options={TYPE_OPTIONS}
        shown={shown}
        onChange={onShownChange}
        className="justify-center mb-6"
      />
      <ForecastLayout
        week={
          <ForecastWeekRows
            days={days}
            todayKey={todayKey}
            forecast={forecast}
            shown={shown}
            scale={bars.scale}
          />
        }
        captions={
          <>
            <OverviewCaption
              Icon={CalendarClock}
              label="Next 7 days"
              value={formatRawCount(weekTotal)}
              className="text-xs"
            />
            <OverviewCaption
              Icon={Sprout}
              label="New cards"
              value={formatRawCount(totalShown(forecast.newCards, shown))}
              info="Cards in your review pile that you haven't reviewed yet. They're ready to review now. The days here don't count them."
              className="text-xs"
            />
          </>
        }
        year={
          <div
            key={compact ? "compact" : "wide"}
            className="animate-fade-in-fast"
          >
            <ForecastYearGrid
              range={range}
              todayKey={todayKey}
              forecast={forecast}
              shown={shown}
              compact={compact}
              scale={scale}
            />
          </div>
        }
        legend={legend}
      />
    </div>
  );
};
