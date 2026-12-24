import { useKanjiSearch } from "@/kanji-worker/kanji-worker-hooks";
import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { toSearchSettings } from "@/lib/settings/search-settings-adapter";
import type { TextSearch } from "@/lib/settings/settings";

const EVERY_KANJI = toSearchSettings(new URLSearchParams());

/** Every bookmarked kanji as a multi-kanji search, in the grid's own order. */
export const useBookmarksSearch = (): {
  count: number;
  search: TextSearch;
} => {
  const { kanji } = useBookmarkedKanji();
  const gridOrder = new Set(useKanjiSearch(EVERY_KANJI).data ?? []);
  const ordered = [
    ...[...gridOrder].filter((k) => kanji.has(k)),
    // Until the list has loaded, and for any kanji it doesn't have.
    ...[...kanji].filter((k) => !gridOrder.has(k)),
  ];
  return {
    count: kanji.size,
    search: { type: "multi-kanji", text: ordered.join("") },
  };
};
