import type { CardType, ReviewPileItemView } from "engine-contract";
import {
  addDays,
  type DateRange,
  parseLocalDateKey,
  toLocalDateKey,
} from "@/lib/activity";
import { ALL_CARD_TYPES, cardProgress } from "@/lib/engine/card-types";
import { isCardStarted } from "@/lib/engine/mastery-metrics";
import { formatRawCount } from "@/lib/format-count";

export type CardCounts = Record<CardType, number>;

/** Which card types the forecast counts (its checkboxes). */
export type ShownCardTypes = Record<CardType, boolean>;

export type ReviewForecast = {
  /** Local YYYY-MM-DD → its scheduled reviews; days without any are absent. */
  byDay: Record<string, CardCounts>;
  /** The part of today's reviews that was due on an earlier day. */
  backlog: CardCounts;
  /** Cards in the pile that were never reviewed; on no day of `byDay`. */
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

const BUSY_DAY_PERCENTILE = 0.9;

/**
 * The count a heatmap square must come near to be the brightest: busier than
 * 90% of the days with reviews. Not the busiest day itself, because today's
 * backlog can be many times a normal day and would make every other day faint.
 */
export const busyDayCount = (
  { byDay }: ReviewForecast,
  range: DateRange,
  shown: ShownCardTypes
): number => {
  const totals = Object.entries(byDay)
    .filter(([key]) => key >= range.start && key <= range.end)
    .map(([, counts]) => totalShown(counts, shown))
    .filter((total) => total > 0)
    .sort((a, b) => a - b);
  return totals[Math.floor((totals.length - 1) * BUSY_DAY_PERCENTILE)] ?? 0;
};

/** Sun→Sat. */
const WEEKDAY_KANJI = ["日", "月", "火", "水", "木", "金", "土"] as const;

/** A day `offset` days from today: 今日, 明日, then its weekday's kanji. */
export const dayKanji = (dateKey: string, offset: number): string => {
  if (offset === 0) return "今日";
  if (offset === 1) return "明日";
  return WEEKDAY_KANJI[parseLocalDateKey(dateKey).getDay()];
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
