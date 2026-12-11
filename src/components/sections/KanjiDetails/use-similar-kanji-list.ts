import { useSimilarKanjis } from "@/kanji-worker/kanji-worker-hooks";
import { dedupe } from "@/lib/utils";

/** Five per row at most, so the grid is 5 × 2 at most. */
const MAX_SIMILAR_KANJI = 10;

/**
 * The look-alikes shown for a kanji (the drawer's and the game info modal's
 * Visually Similar Kanji): most similar first, at most ten, empty while
 * loading. Games that need every look-alike use useSimilarKanjis.
 */
export const useSimilarKanjiList = (kanji: string) =>
  dedupe(useSimilarKanjis(kanji).data ?? []).slice(0, MAX_SIMILAR_KANJI);
