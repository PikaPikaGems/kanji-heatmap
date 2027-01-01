import { useKanjiSearch } from "@/kanji-worker/kanji-worker-hooks";
import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { useReviewPileByKanji } from "@/lib/engine/use-review-pile";
import {
  editBookmarksPageMeta,
  editReviewPilePageMeta,
} from "@/lib/pages/nav-links";
import {
  toSearchParams,
  toSearchSettings,
} from "@/lib/settings/search-settings-adapter";
import type { TextSearch } from "@/lib/settings/settings";

const EVERY_KANJI = toSearchSettings(new URLSearchParams());

export type KanjiSetSearch = {
  /** Undefined until the set has loaded. */
  count: number | undefined;
  search: TextSearch;
};

/** A set of kanji as a multi-kanji search, in the grid's own order. */
const useKanjiSetSearch = (
  isLoading: boolean,
  kanji: Pick<ReadonlySet<string>, "has" | "size" | "keys">
): KanjiSetSearch => {
  const gridOrder = new Set(useKanjiSearch(EVERY_KANJI).data ?? []);
  const ordered = [
    ...[...gridOrder].filter((k) => kanji.has(k)),
    // Until the list has loaded, and for any kanji it doesn't have.
    ...[...kanji.keys()].filter((k) => !gridOrder.has(k)),
  ];
  return {
    count: isLoading ? undefined : kanji.size,
    search: { type: "multi-kanji", text: ordered.join("") },
  };
};

/** Every bookmarked kanji as a search. */
export const useBookmarksSearch = (): KanjiSetSearch => {
  const { status, kanji } = useBookmarkedKanji();
  return useKanjiSetSearch(status === "loading", kanji);
};

/** Every kanji in the review pile as a search. */
export const useReviewPileSearch = (): KanjiSetSearch => {
  const { status, byKanji } = useReviewPileByKanji();
  return useKanjiSetSearch(status === "loading", byKanji);
};

export type EditLink = {
  /** Undefined until the set has loaded. */
  count: number | undefined;
  href: string;
};

/** An edit page with its whole set filled in as a multi-kanji search. */
const toEditLink = (
  page: string,
  { count, search }: KanjiSetSearch
): EditLink => {
  const params = toSearchParams(new URLSearchParams(), "textSearch", search);
  return { count, href: `${page}?${params}` };
};

/** /bookmarks/edit with every bookmark filled in. */
export const useEditBookmarksLink = (): EditLink =>
  toEditLink(editBookmarksPageMeta.href, useBookmarksSearch());

/** /review-pile/edit with the whole review pile filled in. */
export const useEditReviewPileLink = (): EditLink =>
  toEditLink(editReviewPilePageMeta.href, useReviewPileSearch());
