import type {
  CardProgress,
  FsrsLearningState,
  ReviewSettings,
} from "engine-contract";
import {
  dateChrono,
  defineScheduler,
  Rating,
  schedulerDesiredRetentionMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerStatsMiddleware,
  State,
  type StepUnit,
} from "ts-fsrs";
import {
  curve,
  FSRS7Model,
  migrateFSRS7Parameters,
} from "ts-fsrs/models/fsrs-7";
import { LEVEL_START_DAYS, levelDays } from "./mastery-metrics";

/*
 * When a card would reach each mastery level if it were remembered ("Good")
 * at every review from now on. It loads ts-fsrs, so import it lazily.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
/** Reviews simulated before a level counts as out of reach. */
const MAX_REVIEWS = 100;

// The study engine's own scheduler (its `core/review-scheduler.ts`), so the
// estimate follows the intervals the engine will really set.
const definition = defineScheduler({
  model: FSRS7Model,
  chrono: dateChrono,
}).use(
  schedulerDesiredRetentionMiddleware,
  schedulerStatsMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware
);

const toSteps = (minutes: number[]) =>
  minutes.map((value) => `${value}m` as StepUnit);

const createScheduler = (settings: ReviewSettings) =>
  definition.create({
    config: {
      fractionalDays: true,
      weights: migrateFSRS7Parameters(settings.modelWeights),
      desiredRetention: settings.requestRetention,
      maximumInterval: settings.maximumIntervalDays,
      enableShortTerm: true,
      allowModelOverride: settings.allowModelOverride ?? false,
      learningSteps: toSteps(settings.learningStepsMinutes),
      relearningSteps: toSteps(settings.relearningStepsMinutes),
    },
  });

const STATES: Record<FsrsLearningState, State> = {
  new: State.New,
  learning: State.Learning,
  review: State.Review,
  relearning: State.Relearning,
};

/** Halves `[low, high]` (in logs) towards where `isPast` turns true. */
const bisect = (
  low: number,
  high: number,
  isPast: (value: number) => boolean
) => {
  let [from, to] = [Math.log(low), Math.log(high)];
  for (let step = 0; step < 50; step++) {
    const middle = (from + to) / 2;
    if (isPast(Math.exp(middle))) to = middle;
    else from = middle;
  }
  return Math.exp((from + to) / 2);
};

const STABILITY_MIN = 1e-4;
const STABILITY_MAX = 36500;
const FAST_GRID = Array.from(
  { length: 80 },
  (_, i) => STABILITY_MIN * Math.pow(STABILITY_MAX / STABILITY_MIN, i / 79)
);

/**
 * FSRS-7 keeps a slow and a fast stability, but the engine only gives what
 * they add up to: the days until recall is 90%, and recall right now. This
 * finds the pair that gives both.
 */
const recoverMemory = (card: CardProgress, weights: number[]) => {
  const { difficulty } = card;
  const elapsedDays = Math.max(
    0,
    (card.retrievabilityAsOf - Date.parse(card.lastReviewedAt ?? card.dueAt)) /
      DAY_MS
  );
  const recall = (days: number, stability: number, stabilityFast: number) =>
    curve(weights, days, { stability, stabilityFast, difficulty })
      .retrievability;
  /** The slow stability that puts 90% where the engine says it is. */
  const slowFor = (fast: number) =>
    bisect(
      STABILITY_MIN,
      STABILITY_MAX,
      (slow) => recall(card.stability, slow, fast) > 0.9
    );
  /** How far off today's recall is. */
  const miss = (fast: number) =>
    recall(elapsedDays, slowFor(fast), fast) - card.retrievability;

  // Right at the review recall is 100% for every pair, so it says nothing:
  // take the ratio a card starts with.
  if (elapsedDays === 0) {
    const stabilityFast = card.stability * 0.8;
    return { stability: slowFor(stabilityFast), stabilityFast, difficulty };
  }

  const misses = FAST_GRID.map(miss);
  const crossing = misses.findIndex(
    (value, i) => i > 0 && value > 0 !== misses[i - 1] > 0
  );
  const closest = misses.reduce(
    (best, value, i) => (Math.abs(value) < Math.abs(misses[best]) ? i : best),
    0
  );
  const startsAbove = misses[crossing - 1] > 0;
  const stabilityFast =
    crossing === -1
      ? FAST_GRID[closest]
      : bisect(
          FAST_GRID[crossing - 1],
          FAST_GRID[crossing],
          (fast) => miss(fast) > 0 !== startsAbove
        );
  return { stability: slowFor(stabilityFast), stabilityFast, difficulty };
};

/**
 * Days from `now` (ms) until a reviewed card reaches each of `levels`, if it
 * is remembered at every review, on time. Null for a level it can't reach,
 * e.g. when the maximum interval setting is below what the level needs.
 */
export const forecastLevels = (
  card: CardProgress,
  settings: ReviewSettings,
  levels: readonly number[],
  now: number
): (number | null)[] => {
  const scheduler = createScheduler(settings);
  const weights = migrateFSRS7Parameters(settings.modelWeights);
  const firstReviewedAt = Date.parse(card.firstReviewedAt ?? card.dueAt);
  let intervalDays = levelDays(card, now).intervalDays;
  let reviewedAt = now;
  let current: Parameters<typeof scheduler.review>[0]["card"] = {
    ...recoverMemory(card, weights),
    dueAt: new Date(card.dueAt),
    scheduledDays: card.scheduledDays,
    learningStep: card.learningStepIndex,
    reps: card.repetitions,
    lapses: card.lapses,
    state: STATES[card.learningState],
    scheduleStatus:
      card.learningState === "relearning" ? "learning" : card.learningState,
    lastReviewAt: new Date(card.lastReviewedAt ?? card.dueAt),
  };

  const reached = levels.map((): number | null => null);
  for (let review = 0; review <= MAX_REVIEWS; review++) {
    for (const [i, level] of levels.entries()) {
      const goal = LEVEL_START_DAYS[level];
      if (reached[i] == null && intervalDays >= goal) {
        // The gap is long enough: only the card's age can still be missing.
        const oldEnoughAt = firstReviewedAt + goal * DAY_MS;
        reached[i] = (Math.max(reviewedAt, oldEnoughAt) - now) / DAY_MS;
      }
    }
    if (reached.every((days) => days != null)) break;

    // An overdue card is reviewed today.
    reviewedAt = Math.max(reviewedAt, current.dueAt.getTime());
    current = scheduler.review({
      card: current,
      now: new Date(reviewedAt),
      grade: Rating.Good,
    }).card;
    intervalDays = (current.dueAt.getTime() - reviewedAt) / DAY_MS;
  }
  return reached;
};
