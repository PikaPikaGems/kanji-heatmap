import type { ActiveReview, FsrsRating } from "engine-contract";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const MONTH_DAYS = 30;

type IntervalUnit = "minute" | "hour" | "day" | "month";

const SHORT_UNITS: Record<IntervalUnit, string> = {
  minute: "m",
  hour: "h",
  day: "d",
  month: "mo",
};

/** An interval in the largest unit that fits, rounded; at least a minute. */
const roundInterval = (ms: number): [number, IntervalUnit] => {
  const minutes = Math.max(1, Math.round(ms / MINUTE_MS));
  if (minutes < 60) return [minutes, "minute"];

  const hours = Math.round(ms / HOUR_MS);
  if (hours < 24) return [hours, "hour"];

  const days = Math.round(ms / DAY_MS);
  if (days < MONTH_DAYS) return [days, "day"];

  return [Math.max(1, Math.round(days / MONTH_DAYS)), "month"];
};

/** Short interval label: 5m, 3h, 12d, 4mo. Never shorter than 1m. */
export const formatInterval = (ms: number): string => {
  const [value, unit] = roundInterval(ms);
  return `${value}${SHORT_UNITS[unit]}`;
};

const withUnit = (value: number, unit: string) =>
  `${value} ${value === 1 ? unit : `${unit}s`}`;

/** `formatInterval` in words: "5 minutes", "1 day", "4 months". */
const formatIntervalWords = (ms: number): string =>
  withUnit(...roundInterval(ms));

/**
 * A length of `days` in words, in the largest unit that fits (never years,
 * like the max-interval slider): "40 minutes", "5.5 hours", "12 days",
 * "19.2 months".
 */
export const formatDaysHuman = (days: number): string => {
  const oneDecimal = (value: number) => Math.round(value * 10) / 10;

  if (days < 1 / 24) {
    return withUnit(Math.max(1, Math.round(days * 24 * 60)), "minute");
  }
  if (days < 1) return withUnit(oneDecimal(days * 24), "hour");
  if (days < MONTH_DAYS) return withUnit(oneDecimal(days), "day");
  return withUnit(oneDecimal(days / MONTH_DAYS), "month");
};

/**
 * The frozen next-review interval of each rating for an open review
 * (`scheduledAt - openedAt`, host/api/REVIEWS.md).
 */
const formatRatingIntervals = (
  review: ActiveReview,
  format: (ms: number) => string
): Record<FsrsRating, string> => {
  const label = (rating: FsrsRating) =>
    format(Date.parse(review.previews[rating].scheduledAt) - review.openedAt);
  return {
    again: label("again"),
    hard: label("hard"),
    good: label("good"),
    easy: label("easy"),
  };
};

/** Each rating's interval as a button's short label: "5d". */
export const ratingIntervalLabels = (review: ActiveReview) =>
  formatRatingIntervals(review, formatInterval);

/** Each rating's interval in words, for after the answer: "5 days". */
export const ratingIntervalWords = (review: ActiveReview) =>
  formatRatingIntervals(review, formatIntervalWords);
