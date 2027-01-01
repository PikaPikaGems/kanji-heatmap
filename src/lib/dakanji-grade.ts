/** Shared DaKanji grade copy for writing practice + production quiz. */

export type GradeResult = {
  /** 0-based index in top-10, or -1 if missing */
  rank: number;
  topGuess: string | null;
};

export type GradeBand = "awesome" | "solid" | "getting-there" | "not-quite";

export const getGradeBand = (rank: number): GradeBand => {
  if (rank === 0) return "awesome";
  if (rank >= 1 && rank <= 2) return "solid";
  if (rank >= 3) return "getting-there";
  return "not-quite";
};

/** Full message used under the writing-practice pad. */
export const gradeMessage = (kanji: string, result: GradeResult): string => {
  const { rank, topGuess } = result;
  if (rank === 0) {
    return `🎯 Awesome · That's ${kanji}`;
  }
  if (rank >= 1 && rank <= 2) {
    return topGuess
      ? `💚 Solid · Near miss — Looks a bit like ${topGuess}`
      : `💚 Solid · Near miss — keep refining`;
  }
  if (rank >= 3) {
    return topGuess
      ? `🌀 Getting there · Looks more like ${topGuess}`
      : `🌀 Getting there · Keep refining`;
  }
  return topGuess
    ? `🙈 Not quite · Looks more like ${topGuess}`
    : `🙈 Not quite · Try again`;
};

/** Short headline for the select / feedback drawers. */
export const gradeHeadline = (rank: number): string => {
  const band = getGradeBand(rank);
  if (band === "awesome") {
    return "🎯 Awesome!";
  }
  if (band === "solid") {
    return "💚 Solid · Almost perfect!";
  }
  if (band === "getting-there") {
    return "🌀 Getting there";
  }
  // "not-quite"
  return "🙈 Not quite";
};

/** The backup recognizer's bands: kanji in its top 2, then in its top 6. */
const ROUGH_AWESOME_TOP_K = 2;
const ROUGH_SOLID_TOP_K = 6;

/**
 * Headline for a drawing read by the backup recognizer. It is often wrong, so
 * it never says "Not quite". What it read comes after the user has graded
 * themselves (`guessVersusAnswer`).
 */
export const roughGradeHeadline = (rank: number): string => {
  if (rank >= 0 && rank < ROUGH_AWESOME_TOP_K) return "🎯 Awesome!";
  if (rank >= 0 && rank < ROUGH_SOLID_TOP_K) return "💚 Solid!";
  return "💪 Could be better";
};

/** "❌ guess ✅ answer", or null when the recognizer read the right kanji. */
export const guessVersusAnswer = (
  topGuess: string | null,
  answer: string
): string | null =>
  topGuess == null || topGuess === answer
    ? null
    : `❌ ${topGuess}\u2003✅ ${answer}`;

/**
 * Title for the feedback drawer after the user picks (or forgot).
 * "correct" = they selected the right kanji (drawing grade may still be not-quite).
 */
export const feedbackTitle = (
  variant: "correct" | "incorrect",
  { rank, topGuess }: GradeResult
): string => {
  const band = getGradeBand(rank);
  if (variant === "incorrect") {
    return band === "not-quite" && topGuess
      ? `🙈 Not quite · Looks more like ${topGuess}`
      : "Not quite — here is the correct kanji";
  }
  if (band === "awesome") {
    return "🎯 Awesome!";
  }
  if (band === "solid") {
    return topGuess ? `💚 Solid · Looks a bit like ${topGuess}` : "💚 Solid!";
  }
  if (band === "getting-there") {
    return topGuess
      ? `🌀 Getting there · Looks more like ${topGuess}`
      : "🌀 Getting there!";
  }
  // "not-quite"
  // Right kanji picked, but drawing wasn't in the model top-10.
  return "🎉 That's the one!";
};
