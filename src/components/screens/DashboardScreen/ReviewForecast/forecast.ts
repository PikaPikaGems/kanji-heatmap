import type { CardType, ReviewPileItemView } from "engine-contract";
import {
  addDays,
  type DateRange,
  getActivityLevel,
  parseLocalDateKey,
  toLocalDateKey,
} from "@/lib/activity";
import { ALL_CARD_TYPES, cardProgress } from "@/lib/engine/card-types";
import { isCardStarted } from "@/lib/engine/mastery-metrics";
import { formatRawCount } from "@/lib/format-count";
import type { FreqCategory } from "@/lib/freq/freq-category";

export type CardCounts = Record<CardType, number>;

/** Which card types the forecast counts (its checkboxes). */
export type ShownCardTypes = Record<CardType, boolean>;

export type ReviewForecast = {
  /** Local YYYY-MM-DD → its scheduled reviews; days without any are absent. */
  byDay: Record<string, CardCounts>;
  /** The part of today's reviews that was due on an earlier day. */
  backlog: CardCounts;
  /** Never reviewed, so ready right away; on no day of `byDay`. */
  newCards: CardCounts;
};

const NO_CARDS: CardCounts = { writing: 0, reading: 0, secondaryReading: 0 };

/**
 * Buckets every pile card by the day its next review is due. Only that one
 * review is known, so a card is never counted twice. Overdue cards wait for
 * today, so they count there.
 */
export const buildForecast = (
  pile: readonly ReviewPileItemView[],
  todayKey: string
): ReviewForecast => {
  const byDay: Record<string, CardCounts> = {};
  const backlog = { ...NO_CARDS };
  const newCards = { ...NO_CARDS };

  for (const item of pile) {
    for (const cardType of ALL_CARD_TYPES) {
      const card = cardProgress(item, cardType);
      if (!card) continue;
      if (!isCardStarted(card)) {
        newCards[cardType] += 1;
        continue;
      }
      const dueKey = toLocalDateKey(new Date(card.dueAt));
      const overdue = dueKey < todayKey;
      if (overdue) backlog[cardType] += 1;
      const day = (byDay[overdue ? todayKey : dueKey] ??= { ...NO_CARDS });
      day[cardType] += 1;
    }
  }

  return { byDay, backlog, newCards };
};

/** A day's reviews per card type; zeros when nothing is due. */
export const countsOn = (
  forecast: ReviewForecast,
  dateKey: string
): CardCounts => forecast.byDay[dateKey] ?? NO_CARDS;

/** The counts of the shown card types, added up. */
export const totalShown = (counts: CardCounts, shown: ShownCardTypes) =>
  ALL_CARD_TYPES.reduce(
    (sum, cardType) => sum + (shown[cardType] ? counts[cardType] : 0),
    0
  );

/** `count` days from today on, as local YYYY-MM-DD. */
export const upcomingDays = (todayKey: string, count: number): string[] => {
  const today = parseLocalDateKey(todayKey);
  return Array.from({ length: count }, (_, i) =>
    toLocalDateKey(addDays(today, i))
  );
};

/** Today and the 364 days after it. */
export const yearAhead = (todayKey: string): DateRange => ({
  start: todayKey,
  end: toLocalDateKey(addDays(parseLocalDateKey(todayKey), 364)),
});

/** How a day's reviews map to its bar's length and its square's brightness. */
export type ForecastScale = "fixed" | "relative";

export const FORECAST_SCALES: readonly ForecastScale[] = ["fixed", "relative"];

export const FORECAST_SCALE_LABELS: Record<ForecastScale, string> = {
  fixed: "Fixed",
  relative: "Relative",
};

export const BAR_SCALE_DETAILS: Record<ForecastScale, string> = {
  fixed: "Full at 100, lime above",
  relative: "To the busiest of the 7",
};

export const HEATMAP_SCALE_DETAILS: Record<ForecastScale, string> = {
  fixed: "1–20, 21–60, 61+ reviews",
  relative: "To the busiest day ahead",
};

const FIXED_FULL_BAR = 100;

/** A bar's length in percent, and whether its day has more than fits in it. */
export const forecastBar = (
  scale: ForecastScale,
  total: number,
  busiest: number
): { percent: number; over: boolean } => {
  const full = scale === "fixed" ? FIXED_FULL_BAR : busiest;
  if (full === 0) return { percent: 0, over: false };
  return {
    percent: Math.min(100, (total / full) * 100),
    over: total > full,
  };
};

/** The shades each heatmap scale uses, for the legend. */
export const FORECAST_SCALE_LEVELS: Record<
  ForecastScale,
  readonly FreqCategory[]
> = {
  fixed: [0, 1, 2, 4],
  relative: [0, 1, 2, 3, 4],
};

const fixedLevel = (total: number): FreqCategory => {
  if (total <= 0) return 0;
  if (total <= 20) return 1;
  if (total <= 60) return 2;
  return 4;
};

/** A few reviews never look busy, however quiet the other days are. */
const MIN_BUSIEST = 10;

/**
 * What the relative scale compares days against: the busiest day after today.
 * Today is left out because its backlog can be many times a normal day and
 * would make every other day faint; it counts only when no later day has any.
 */
const busiestUpcoming = (
  { byDay }: ReviewForecast,
  { start: todayKey, end }: DateRange,
  shown: ShownCardTypes
): number => {
  const later = Object.entries(byDay)
    .filter(([key]) => key > todayKey && key <= end)
    .map(([, counts]) => totalShown(counts, shown));
  const busiest = Math.max(0, ...later);
  if (busiest > 0) return Math.max(MIN_BUSIEST, busiest);
  return Math.max(MIN_BUSIEST, totalShown(byDay[todayKey] ?? NO_CARDS, shown));
};

/** Turns a day's total into its brightness on `scale`. `range` starts today. */
export const forecastLeveler = (
  scale: ForecastScale,
  forecast: ReviewForecast,
  range: DateRange,
  shown: ShownCardTypes
): ((total: number) => FreqCategory) => {
  if (scale === "fixed") return fixedLevel;
  const busiest = busiestUpcoming(forecast, range, shown);
  return (total) => getActivityLevel(total, busiest);
};

/** Sun→Sat. */
const WEEKDAY_KANJI = ["日", "月", "火", "水", "木", "金", "土"] as const;

/** 今日, 明日, then the weekday's kanji. */
export const dayKanji = (dateKey: string, todayKey: string): string => {
  if (dateKey === todayKey) return "今日";
  const tomorrow = addDays(parseLocalDateKey(todayKey), 1);
  if (dateKey === toLocalDateKey(tomorrow)) return "明日";
  return WEEKDAY_KANJI[parseLocalDateKey(dateKey).getDay()];
};

/** The same in short English: "today", "tom", then "sun", "mon", etc. */
export const dayShortName = (dateKey: string, todayKey: string): string => {
  if (dateKey === todayKey) return "today";
  const tomorrow = addDays(parseLocalDateKey(todayKey), 1);
  if (dateKey === toLocalDateKey(tomorrow)) return "tom";
  return parseLocalDateKey(dateKey)
    .toLocaleDateString("en-US", { weekday: "short" })
    .toLowerCase();
};

/** The day in English: "Today" or its weekday, e.g. "Saturday". */
export const dayName = (dateKey: string, todayKey: string): string =>
  dateKey === todayKey
    ? "Today"
    : parseLocalDateKey(dateKey).toLocaleDateString("en-US", {
        weekday: "long",
      });

/** "1 review", "1,204 reviews" or "No reviews". */
export const reviewsLabel = (count: number): string => {
  if (count === 0) return "No reviews";
  return `${formatRawCount(count)} review${count === 1 ? "" : "s"}`;
};
