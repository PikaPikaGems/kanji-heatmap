import type { PracticeActivityType } from "@/lib/practice/activity";
import { safeReadJson } from "@/lib/storage";
import type { DeckFilterSettings, PracticeItem } from "./types";

/**
 * An unfinished practice run, saved so the start screen can offer to pick it
 * up again: the deck's kanji in play order, how many were answered in
 * finished rounds, and the filters the deck was built from.
 */
export type SavedRun = { filtersKey: string; kanji: string[]; cursor: number };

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
  } catch {
    // ignore write failures (e.g. private mode quota)
  }
};

/**
 * The saved run rebuilt from today's deck, when its filters still match and
 * kanji are left: the saved order (kanji no longer in the deck dropped) and
 * where to pick up.
 */
export const resumableRun = (
  saved: SavedRun | null,
  filters: DeckFilterSettings,
  deck: PracticeItem[]
): { deck: PracticeItem[]; startAt: number } | null => {
  if (saved == null || saved.filtersKey !== filtersKeyOf(filters)) return null;
  const byKanji = new Map(deck.map((item) => [item.kanji, item]));
  const resumed: PracticeItem[] = [];
  let startAt = 0;
  saved.kanji.forEach((kanji, i) => {
    const item = byKanji.get(kanji);
    if (!item) return;
    resumed.push(item);
    if (i < saved.cursor) startAt++;
  });
  if (startAt === 0 || startAt >= resumed.length) return null;
  return { deck: resumed, startAt };
};
