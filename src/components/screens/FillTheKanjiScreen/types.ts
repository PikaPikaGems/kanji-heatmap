import type { FillTheKanjiSetId } from "@/lib/fill-the-kanji/sets";
import type { TileCount } from "@/lib/fill-the-kanji/puzzle";
import type { FillTheKanjiItem } from "@/lib/fill-the-kanji/types";

/** How sound is played on a correct answer, when sound is enabled. */
export type SoundMode = "correct" | "speak";

/**
 * Listening reads each sentence aloud when it appears and starts its English
 * blurred; translating stays quiet until asked and shows the English.
 */
export type FillTheKanjiMode = "listening" | "translating";

export type FillTheKanjiSettings = {
  setId: FillTheKanjiSetId;
  /** Last selected batch per set, so switching sets keeps your place. */
  batchBySet: Partial<Record<FillTheKanjiSetId, number>>;
  sound: { enabled: true; type: SoundMode } | { enabled: false };
  /** Optional: older saved settings lack it (see `modeOf`). */
  mode?: FillTheKanjiMode;
  /**
   * Replaced by `mode`; only read to pick the mode of settings saved before
   * it. Optional: even older saved settings lack it.
   */
  readAloudOnShow?: boolean;
  /** Multiple choice tiles per sentence. Optional: older saved settings lack it. */
  tileCount?: TileCount;
};

/** An answer kanji that wasn't placed: left empty (forgot) or filled with another kanji (wrong). */
export type MissedKanji = { kanji: string; kind: "forgot" | "wrong" };

export type ItemResult = {
  item: FillTheKanjiItem;
  correct: boolean;
  missed: MissedKanji[];
};
