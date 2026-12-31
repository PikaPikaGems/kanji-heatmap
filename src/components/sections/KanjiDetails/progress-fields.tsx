import type { ReactNode } from "react";
import type { CardProgress } from "engine-contract";
import { BandRows } from "@/components/screens/MasteryScreen/MeasureIntro";
import { formatDaysHuman, formatInterval } from "@/lib/engine/format-interval";
import { getBandFillCn } from "@/lib/engine/mastery-colors";
import {
  MEASURE_INTROS,
  NEW_LABEL,
} from "@/lib/engine/mastery-heatmap-metrics";
import {
  difficultyBand,
  isCardStarted,
  levelDays,
  MASTERY_LEVEL_LABELS,
  masteryLevel,
  type MasteryMetric,
  stabilityBand,
} from "@/lib/engine/mastery-metrics";
import { relativeTime } from "@/lib/engine/relative-time";
import { RatingCounts, RatingsLegend } from "./RatingCounts";

export const NONE = "—";
const NOT_APPLICABLE = "N/A";

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const formatDate = (timestamp: string) =>
  new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const countDays = (days: number) =>
  `${days.toLocaleString()} ${days === 1 ? "day" : "days"}`;

const correctCount = (card: CardProgress) => {
  const ratings = card.ratingsSummary ?? {};
  return (ratings.hard ?? 0) + (ratings.good ?? 0) + (ratings.easy ?? 0);
};

export type ProgressCell = {
  text: ReactNode;
  /** Fill of a small swatch before the text, as on the /mastery heatmap. */
  swatchCn?: string;
};

export type ProgressField = {
  label: string;
  /** Short plain-English meaning, shown in the label's info popover. */
  definition: ReactNode;
  /**
   * The cell for one card. `card` is null when there is no card yet (logged
   * out, or the kanji is not in the review pile).
   */
  cell: (card: CardProgress | null, now: number) => ProgressCell;
};

/** A field that is a plain value of a card (`fallback` with no card). */
const valueField = (
  label: string,
  definition: string,
  fallback: string,
  value: (card: CardProgress, now: number) => string
): ProgressField => ({
  label,
  definition,
  cell: (card, now) => ({ text: card ? value(card, now) : fallback }),
});

/**
 * Like `valueField`, for values a card only has once it has been graded.
 * With `band`, a swatch in the card's /mastery heatmap color for that
 * measure goes before the value.
 */
const studiedField = (
  label: string,
  definition: string,
  value: (card: CardProgress, now: number) => string,
  band?: { measure: MasteryMetric; of: (card: CardProgress) => number }
): ProgressField => ({
  label,
  definition,
  cell: (card, now) => {
    if (card == null) return { text: NOT_APPLICABLE };
    if (!isCardStarted(card)) return { text: NONE };
    if (!band) return { text: value(card, now) };
    const of = band.of(card);
    return {
      text: value(card, now),
      swatchCn: getBandFillCn(band.measure, of),
    };
  },
});

const masteryCell = (card: CardProgress | null, now: number): ProgressCell => {
  const level = card && isCardStarted(card) ? masteryLevel(card, now) : null;
  return {
    text: level == null ? NEW_LABEL : MASTERY_LEVEL_LABELS[level],
    swatchCn: getBandFillCn("mastery", level),
  };
};

/** Without what the square means: the panels don't show one. */
export const DIFFICULTY_DEFINITION =
  "How hard it is for you, from 1 (easy) to 10 (hard). Forgetting raises it; easy answers lower it.";

/** Every field of a card, in the table's order (design doc 5.4). */
export const PROGRESS_FIELDS = {
  next: valueField(
    "Next review",
    "When it comes up for review again. Due now means it's ready to review.",
    NOT_APPLICABLE,
    (card, now) => {
      const dueMs = Date.parse(card.dueAt);
      return dueMs <= now ? "Due now" : formatInterval(dueMs - now);
    }
  ),
  mastery: {
    label: "Mastery",
    // The same bands as the /mastery legend's popover.
    definition: (
      <>
        <p className="mb-2">{MEASURE_INTROS.mastery}</p>
        <BandRows measure="mastery" />
      </>
    ),
    cell: masteryCell,
  },
  stability: studiedField(
    "Stability",
    MEASURE_INTROS.stability,
    (card) => formatDaysHuman(card.stability),
    { measure: "stability", of: (card) => stabilityBand(card.stability) }
  ),
  difficulty: studiedField(
    "Difficulty",
    `${DIFFICULTY_DEFINITION} A brighter square means easier.`,
    (card) => `${card.difficulty.toFixed(1)} / 10`,
    { measure: "difficulty", of: (card) => difficultyBand(card.difficulty) }
  ),
  state: valueField(
    "State",
    "Where it is in its schedule: New (not reviewed yet), Learning (first short steps), Review (spaced-out reviews) or Relearning (short steps again after you forgot it).",
    NOT_APPLICABLE,
    (card) => capitalize(card.learningState)
  ),
  reviews: valueField(
    "Reviews",
    "How many times you've reviewed it.",
    "0",
    (card) => String(card.repetitions)
  ),
  answers: {
    label: "Answers",
    definition: (
      <>
        <p className="mb-2">How many times you picked each answer.</p>
        <RatingsLegend />
      </>
    ),
    cell: (card) => {
      if (card == null) return { text: NOT_APPLICABLE };
      if (!isCardStarted(card)) return { text: NONE };
      return { text: <RatingCounts ratings={card.ratingsSummary ?? {}} /> };
    },
  },
  correct: valueField(
    "Correct",
    "Reviews you answered Hard, Good or Easy (anything but Again).",
    "0",
    (card) => String(correctCount(card))
  ),
  accuracy: valueField(
    "Accuracy",
    "How many of your reviews were correct, as a percentage.",
    NOT_APPLICABLE,
    (card) =>
      card.repetitions > 0
        ? `${Math.min(100, Math.round((correctCount(card) / card.repetitions) * 100))}%`
        : NONE
  ),
  lapses: valueField(
    "Lapses",
    "How many times you forgot it (answered Again) after you had learned it.",
    "0",
    (card) => String(card.lapses)
  ),
  firstStudied: valueField(
    "First studied",
    "The day of your first review.",
    NOT_APPLICABLE,
    (card) => (card.firstReviewedAt ? formatDate(card.firstReviewedAt) : NONE)
  ),
  lastReviewed: valueField(
    "Last reviewed",
    "How long ago your last review was.",
    NOT_APPLICABLE,
    (card) =>
      card.lastReviewedAt ? relativeTime(Date.parse(card.lastReviewedAt)) : NONE
  ),
  recall: studiedField(
    "Recall now",
    "The chance you'd remember it if you were asked right now. It drops as time passes since your last review.",
    (card) => `${Math.round(card.retrievability * 100)}%`
  ),
} satisfies Record<string, ProgressField>;

/** How old a card is. Only the panels show it, not the table. */
export const AGE_FIELD = studiedField(
  "Age",
  "How long ago you first reviewed it.",
  (card, now) => {
    const { ageDays } = levelDays(card, now);
    return ageDays < 1 ? "Under 1 day" : countDays(Math.floor(ageDays));
  }
);
