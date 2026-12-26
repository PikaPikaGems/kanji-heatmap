import { Bookmark, House } from "lucide-react";
import { Link } from "@/components/dependent/routing";
import {
  ISLAND_ITEM_CN,
  IslandFrame,
} from "@/components/site-layout/IslandFrame";
import { useBookmarksSearch } from "@/hooks/use-bookmarks-search";
import { exploreKanjiPageMeta } from "@/lib/pages/nav-links";
import { defaultSearchTextSettings } from "@/lib/settings/search-settings-adapter";
import type { TextSearch } from "@/lib/settings/settings";
import { cn } from "@/lib/utils";
import {
  useSearchSettings,
  useSearchSettingsDispatch,
} from "@/providers/search-settings-hooks";

const hasSameKanji = (a: TextSearch, b: TextSearch) => {
  if (a.type !== b.type) return false;
  const kanji = new Set(a.text);
  const others = new Set(b.text);
  return kanji.size === others.size && [...kanji].every((k) => others.has(k));
};

/**
 * Fills the search with the bookmarks. On only while the search is exactly
 * the current bookmarks, so un-bookmarking one turns it off; tapping it while
 * on clears the search. With no bookmarks to show, it only clears the search.
 */
const BookmarksSearchButton = () => {
  const { count, search } = useBookmarksSearch();
  const { textSearch } = useSearchSettings();
  const dispatch = useSearchSettingsDispatch();
  const isOn = !!count && hasSameKanji(textSearch, search);
  const canClear = isOn || (count === 0 && textSearch.text !== "");

  return (
    <button
      type="button"
      aria-label={
        count === 0
          ? "Clear search (no bookmarks)"
          : `Show my bookmarks${count === undefined ? "" : ` (${count})`}`
      }
      aria-pressed={isOn}
      disabled={!count && !canClear}
      onClick={() =>
        dispatch("textSearch", canClear ? defaultSearchTextSettings : search)
      }
      className={cn(
        ISLAND_ITEM_CN,
        "gap-1 px-3 text-xs font-extrabold border-2 border-transparent",
        isOn
          ? "bg-green-500 text-black border-b-[4px] border-green-700"
          : "text-green-500 disabled:text-muted-foreground"
      )}
    >
      <Bookmark className="fill-current size-3.5" aria-hidden="true" />
      {/* Room for two digits, so the pill doesn't resize as the number loads. */}
      <span className="min-w-[2ch]">
        {count !== undefined && (
          <span className="animate-fade-in-fast">{count}</span>
        )}
      </span>
    </button>
  );
};

/**
 * /bookmarks/edit's own island: home (`/`), and the bookmarks search.
 */
export const EditIsland = () => (
  <IslandFrame label="Edit bookmarks">
    <Link
      href={exploreKanjiPageMeta.href}
      aria-label="Home"
      className={cn(
        ISLAND_ITEM_CN,
        // Wider than w-9: the same 20px around the icon as in the bookmarks half.
        "w-11 text-muted-foreground hover:text-foreground"
      )}
    >
      <House className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
    </Link>
    <span
      aria-hidden="true"
      className="w-0.5 h-5 mx-0.5 rounded-full bg-foreground/15"
    />
    <BookmarksSearchButton />
  </IslandFrame>
);
