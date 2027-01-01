import type { CardProgress } from "engine-contract";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Recall when the stability is reached: that is what stability measures. */
const RECALL_AT_STABILITY = 0.9;
const DEFAULT_DECAY = 0.5;

/** FSRS's power curve, through 90% at `stability` days. */
const powerRecall = (days: number, stability: number, decay: number) => {
  const factor = Math.pow(RECALL_AT_STABILITY, -1 / decay) - 1;
  return Math.pow(1 + (factor * days) / stability, -decay);
};

/**
 * The decay that takes the curve through today's recall. A smaller decay
 * drops faster at first and slower later, so before the stability recall
 * rises with it, and after the stability recall falls with it. Close to the
 * review or to the stability every decay fits, so the default is used.
 */
const fitDecay = (elapsed: number, stability: number, recall: number) => {
  const position = elapsed / stability;
  if (position < 0.05 || Math.abs(position - 1) < 0.1) return DEFAULT_DECAY;

  let low = 0.05;
  let high = 3;
  for (let step = 0; step < 30; step++) {
    const middle = (low + high) / 2;
    const isTooHigh = powerRecall(elapsed, stability, middle) > recall;
    if (isTooHigh === position < 1) high = middle;
    else low = middle;
  }
  return (low + high) / 2;
};

/**
 * The later of the two marks (today, the next review) sits at about three
 * quarters of the graph, however short or long the time is: 10 minutes after
 * "Forgot" fills it as well as 6 months does.
 */
const ROOM_AFTER_MARKS = 1.35;
/** So a card due the moment it was reviewed still has a time axis. */
const MIN_MARK_DAYS = 1 / (24 * 60);

export type ForgettingCurve = {
  /** Days shown, from the last review. */
  endDays: number;
  elapsedDays: number;
  dueDays: number;
  recallAt: (days: number) => number;
};

/**
 * An estimate of how a reviewed card's memory fades after its last review,
 * from its stability and today's recall (the engine gives no curve). Null for
 * a card that was never reviewed.
 */
export const getForgettingCurve = (
  card: CardProgress
): ForgettingCurve | null => {
  if (!card.lastReviewedAt || card.stability <= 0) return null;

  const reviewedAt = Date.parse(card.lastReviewedAt);
  const elapsedDays = Math.max(
    0,
    (card.retrievabilityAsOf - reviewedAt) / DAY_MS
  );
  const dueDays = Math.max(0, (Date.parse(card.dueAt) - reviewedAt) / DAY_MS);
  const decay = fitDecay(elapsedDays, card.stability, card.retrievability);

  return {
    endDays: Math.max(elapsedDays, dueDays, MIN_MARK_DAYS) * ROOM_AFTER_MARKS,
    elapsedDays,
    dueDays,
    recallAt: (days) => powerRecall(days, card.stability, decay),
  };
};
