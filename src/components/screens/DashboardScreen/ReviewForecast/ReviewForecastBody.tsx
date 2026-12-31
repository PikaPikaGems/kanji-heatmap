import type { ReactNode } from "react";
import { CalendarClock, Sprout } from "lucide-react";
import type { CardType } from "engine-contract";
import { GradientLegend } from "@/components/common/GradientLegend";
import { ShownCheckboxes } from "@/components/common/ShownCheckboxes";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { toLocalDateKey } from "@/lib/activity";
import { ALL_CARD_TYPES, CARD_TYPE_LABELS } from "@/lib/engine/card-types";
import { snapshotValue } from "@/lib/engine/store-cache";
import { useSteadyReviewPile } from "@/lib/engine/use-review-pile";
import { formatRawCount } from "@/lib/format-count";
import { OverviewCaption, OverviewCaptionSkeleton } from "../OverviewCaption";
import { PeriodHeading } from "../PeriodHeading";
import { QueryFallback } from "../QueryFallback";
import { useLiveOrEmpty } from "../use-live-or-empty";
import { ForecastWeekRows, ForecastWeekRowsSkeleton } from "./ForecastWeekRows";
import { ForecastYearGrid, ForecastYearGridSkeleton } from "./ForecastYearGrid";
import {
  buildForecast,
  countsOn,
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

const TYPE_OPTIONS = ALL_CARD_TYPES.map((key) => ({
  key,
  label: CARD_TYPE_LABELS[key],
}));

/** The two charts under their headings, with the numbers between them. */
const ForecastLayout = ({
  week,
  captions,
  year,
}: {
  week: ReactNode;
  captions: ReactNode;
  year: ReactNode;
}) => (
  <>
    <PeriodHeading className="mb-2">Next 7 days</PeriodHeading>
    {week}
    <div className="flex flex-wrap justify-center mt-4 gap-x-5 gap-y-2">
      {captions}
    </div>
    <PeriodHeading className="mt-10 mb-3">Next 365 days</PeriodHeading>
    {year}
    <div className="flex justify-center">
      <div>
        <GradientLegend />
      </div>
    </div>
  </>
);

export const ReviewForecastBody = () => {
  const snapshot = useSteadyReviewPile();
  const pile = useLiveOrEmpty(snapshotValue(snapshot), []);
  const [shown, setShown] = useLocalStorage<ShownCardTypes>(
    SHOWN_TYPES_KEY,
    ALL_TYPES_SHOWN
  );
  const onShownChange = (checked: CardType[]) => {
    for (const cardType of ALL_CARD_TYPES) {
      setShown(cardType, checked.includes(cardType));
    }
  };

  const todayKey = toLocalDateKey();
  const days = upcomingDays(todayKey, 7);
  const range = yearAhead(todayKey);

  if (!pile) {
    return (
      <QueryFallback
        snapshots={[snapshot]}
        skeleton={
          <ForecastLayout
            week={<ForecastWeekRowsSkeleton days={days} />}
            captions={<OverviewCaptionSkeleton />}
            year={<ForecastYearGridSkeleton range={range} />}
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
              info="Cards in your review pile that you haven't reviewed yet. They aren't scheduled, so the days here don't count them."
              className="text-xs"
            />
          </>
        }
        year={
          <ForecastYearGrid
            range={range}
            todayKey={todayKey}
            forecast={forecast}
            shown={shown}
          />
        }
      />
    </div>
  );
};
