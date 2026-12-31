import { formatActivityDay } from "@/lib/activity";
import { ALL_CARD_TYPES, CARD_TYPE_LABELS } from "@/lib/engine/card-types";
import { formatRawCount } from "@/lib/format-count";
import {
  countsOn,
  dayKanji,
  type ReviewForecast,
  reviewsLabel,
  type ShownCardTypes,
  totalShown,
} from "./forecast";

/** One day's reviews per card type; for today, how many are its backlog. */
export const ForecastDayDetail = ({
  dateKey,
  todayKey,
  forecast,
  shown,
}: {
  dateKey: string;
  todayKey: string;
  forecast: ReviewForecast;
  shown: ShownCardTypes;
}) => {
  const counts = countsOn(forecast, dateKey);
  const backlog =
    dateKey === todayKey ? totalShown(forecast.backlog, shown) : 0;

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex items-center justify-center gap-2 font-extrabold">
        <span lang="ja">{dayKanji(dateKey, todayKey)}</span>
        <span aria-hidden className="text-muted-foreground">
          ·
        </span>
        <span>{formatActivityDay(dateKey)}</span>
      </div>
      <div className="text-muted-foreground">
        {reviewsLabel(totalShown(counts, shown))}
      </div>
      {ALL_CARD_TYPES.map((cardType) =>
        shown[cardType] ? (
          <div key={cardType} className="flex justify-between gap-4">
            <span>{CARD_TYPE_LABELS[cardType]}</span>
            <span className="font-bold tabular-nums">
              {formatRawCount(counts[cardType])}
            </span>
          </div>
        ) : null
      )}
      {backlog > 0 && (
        <div className="flex justify-between gap-4 pt-1.5 border-t border-dotted text-muted-foreground">
          <span>From earlier days</span>
          <span className="font-bold tabular-nums">
            {formatRawCount(backlog)}
          </span>
        </div>
      )}
    </div>
  );
};
