import type { Stroke } from "@/lib/stroke-types";
import type {
  DeckFilterSettings,
  PracticeItem as SharedPracticeItem,
  SoundSetting,
} from "@/components/shared-practice";

export type ProductionPracticeSettings = DeckFilterSettings & {
  hearPronunciationOnLoad: boolean;
  /** Sound after answering. Optional: older saved settings lack it. */
  sound?: SoundSetting;
  /** Older saved settings' on/off chime, read when `sound` is missing. */
  celebratorySoundOnCorrect?: boolean;
};

export type PracticeItem = SharedPracticeItem;

export type SessionResult = PracticeItem & {
  correct: boolean;
  gradeRank: number;
};

export type GradeRankInfo = {
  rank: number;
  topGuess: string | null;
  inTop10: boolean;
};

/**
 * How far to trust the recognizer with a drawing:
 * - "strict": DaKanji. Its grade counts, so a "Not quite" drawing fails.
 * - "rough": the backup recognizer, often wrong. It only hints ("Awesome" /
 *   "Solid" / "Could be better") and the user grades themselves.
 * - "none": no recognizer, or this drawing couldn't be graded.
 */
export type DrawingGrader = "strict" | "rough" | "none";

export type DrawingSnapshot = {
  strokes: Stroke[];
  width: number;
  height: number;
};

/**
 * Why a card's drawing has no grade (the pick alone scores it): recognizing it
 * failed, or the recognizer doesn't know this kanji.
 */
export type UngradedReason = "failed" | "unknown-kanji";
