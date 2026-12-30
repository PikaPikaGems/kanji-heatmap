import type { EngineAPI, ReviewPileItemView } from "engine-contract";
import { getCachedStore, keepLastReady } from "./store-cache";
import { type EngineQuerySnapshot, useEngineQuery } from "./use-engine-query";

const pileItemKey = (kanji: string) => `reviews.pile.watch:${kanji}`;

const createPileItemStore = (kanji: string) => (api: EngineAPI) =>
  api.reviews.pile.watch(kanji);

/**
 * One kanji's review-pile item (`reviews.pile.watch(kanji)`): the item when
 * it is in the pile, `null` when it is not. Shared by the drawer's pile button
 * and its "Your progress" accordion so both read the same cached store.
 * Without the short "loading" around every sync, which would close an open
 * remove dialog.
 */
export const useReviewPileItem = (
  kanji: string
): EngineQuerySnapshot<ReviewPileItemView | null> =>
  useEngineQuery(`${pileItemKey(kanji)}:steady`, (api) =>
    keepLastReady(
      getCachedStore(api, pileItemKey(kanji), createPileItemStore(kanji)),
      { onlyWhileWatched: true }
    )
  );

/** Reads the store again after a failed (retryable) snapshot. */
export const refreshReviewPileItem = (api: EngineAPI, kanji: string) =>
  getCachedStore(api, pileItemKey(kanji), createPileItemStore(kanji)).refresh();
