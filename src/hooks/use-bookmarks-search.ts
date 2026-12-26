import { useKanjiSearch } from "@/kanji-worker/kanji-worker-hooks";
import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { editBookmarksPageMeta } from "@/lib/pages/nav-links";
import {
  toSearchParams,
  toSearchSettings,
} from "@/lib/settings/search-settings-adapter";
import type { TextSearch } from "@/lib/settings/settings";

const EVERY_KANJI = toSearchSettings(new URLSearchParams());

/** Every bookmarked kanji as a multi-kanji search, in the grid's own order. */
export const useBookmarksSearch = (): {
  /** Undefined until the bookmarks have loaded. */
  count: number | undefined;
  search: TextSearch;
} => {
  const { status, kanji } = useBookmarkedKanji();
  const gridOrder = new Set(useKanjiSearch(EVERY_KANJI).data ?? []);
  const ordered = [
    ...[...gridOrder].filter((k) => kanji.has(k)),
    // Until the list has loaded, and for any kanji it doesn't have.
    ...[...kanji].filter((k) => !gridOrder.has(k)),
  ];
  return {
    count: status === "loading" ? undefined : kanji.size,
    search: { type: "multi-kanji", text: ordered.join("") },
  };
};

/** /bookmarks/edit with every bookmark filled in as a multi-kanji search. */
export const useEditBookmarksLink = (): {
  /** Undefined until the bookmarks have loaded. */
  count: number | undefined;
  href: string;
} => {
  const { count, search } = useBookmarksSearch();
  const params = toSearchParams(new URLSearchParams(), "textSearch", search);
  return { count, href: `${editBookmarksPageMeta.href}?${params}` };
};
