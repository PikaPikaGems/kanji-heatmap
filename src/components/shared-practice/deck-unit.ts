import type { DeckUnit } from "./types";

/** The unit after a count: "1 word", "5 words", "5 kanji". */
export const deckUnitLabel = (unit: DeckUnit, count: number) =>
  unit === "words" && count === 1 ? "word" : unit;
