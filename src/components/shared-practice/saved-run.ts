import type { PracticeActivityType } from "@/lib/practice/activity";
import { safeReadJson } from "@/lib/storage";
import type { DeckFilterSettings, PracticeItem } from "./types";

/**
 * An unfinished practice run, saved so the start screen can offer to pick it
 * up again: the deck's cards in play order, how many were answered in
 * finished rounds, and the filters the deck was built from.
 */
export type SavedRun = {
  filtersKey: string;
  /** Each card's `runCardId`: its kanji, or in Extra Words its word. */
  kanji: string[];
  cursor: number;
};

/**
 * What a saved run remembers a card by: its kanji, so a run survives a change
 * of the kanji's word. Extra Words can have two cards per kanji but never the
 * same word twice, so there it's the word.
 */
export const runCardId = (
  activityType: PracticeActivityType,
  item: PracticeItem
) => (activityType === "extra_words_practice" ? item.word : item.kanji);

const storageKey = (activityType: PracticeActivityType) =>
  `practice-run.${activityType}`;

/** The filters that decide which kanji are in a deck (not its order). */
export const filtersKeyOf = (filters: DeckFilterSettings) =>
  JSON.stringify([
    filters.jlpt ?? [],
    filters.jouyouGrade ?? [],
    filters.bookmarkedOnly,
  ]);

export const readSavedRun = (activityType: PracticeActivityType) =>
  safeReadJson<SavedRun | null>(storageKey(activityType), null);

/** Saves the run, or forgets it with null (finished). */
export const writeSavedRun = (
  activityType: PracticeActivityType,
  run: SavedRun | null
) => {
  try {
    if (run == null) {
      localStorage.removeItem(storageKey(activityType));
      return;
    }
    localStorage.setItem(storageKey(activityType), JSON.stringify(run));
  } catch (error) {
    // ignore write failures (e.g. private mode quota)
    console.warn("Couldn't save the practice run", error);
  }
};

/**
 * The saved run rebuilt from today's deck, when its filters still match and
 * cards are left: the saved order (cards no longer in the deck dropped) and
 * where to pick up.
 */
export const resumableRun = (
  activityType: PracticeActivityType,
  saved: SavedRun | null,
  filters: DeckFilterSettings,
  deck: PracticeItem[]
): { deck: PracticeItem[]; startAt: number } | null => {
  if (saved == null || saved.filtersKey !== filtersKeyOf(filters)) return null;
  const byId = new Map(
    deck.map((item) => [runCardId(activityType, item), item])
  );
  const resumed: PracticeItem[] = [];
  let startAt = 0;
  saved.kanji.forEach((id, i) => {
    const item = byId.get(id);
    if (!item) return;
    resumed.push(item);
    if (i < saved.cursor) startAt++;
  });
  if (startAt === 0 || startAt >= resumed.length) return null;
  return { deck: resumed, startAt };
};
