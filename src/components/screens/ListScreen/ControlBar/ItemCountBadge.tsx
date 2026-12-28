import { Bookmark } from "lucide-react";
import { Link } from "@/components/dependent/routing/router-adapter";
import { useEditBookmarksLink } from "@/hooks/use-bookmarks-search";
import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { useKanjiSearchResult } from "@/kanji-worker/kanji-worker-hooks";
import { isKanji } from "@/lib/utils";
import { useSearchSettings } from "@/providers/search-settings-hooks";
import { KANJI_COUNT } from "@/lib/options/constants";
import { getFinalResults } from "@/lib/results-utils";

/** Opens /bookmarks/edit exactly as the sidebar's "Edit Bookmarks" does. */
const BookmarksLink = () => {
  const { count, href } = useEditBookmarksLink();

  return (
    <Link
      href={href}
      aria-label={`${count} Bookmarked: edit bookmarks`}
      className="inline-flex items-center gap-1 px-2 text-xs font-extrabold text-green-500 transition-colors border rounded-lg border-green-500/50 bg-background hover:text-cyan-600 hover:border-cyan-600 dark:hover:text-neon-accent dark:hover:border-neon-accent"
    >
      <Bookmark className="fill-current size-3" aria-hidden="true" />
      {count} Bookmarked
    </Link>
  );
};

const KnownBadge = () => {
  const hasBookmarks = useBookmarkedKanji().kanji.size > 0;
  return hasBookmarks ? <BookmarksLink /> : null;
};

/** The page the badge is on: `/`, /mastery and /bookmarks/edit look alike. */
type BadgePage = { emoji: string; title: string };

const ItemsCountLayout = ({
  page,
  count,
  hiddenByFilters = false,
}: {
  page?: BadgePage;
  count: number | null;
  /** Filters hid some matches: a dot in the chip says so. */
  hiddenByFilters?: boolean;
}) => {
  return (
    // Always absolute so this never joins the ControlBar flex row and
    // squeezes the sort/presentation icon buttons out of view.
    <div className="absolute top-[50px] flex flex-wrap gap-1">
      {count != null ? (
        <div className="px-2 text-xs font-extrabold bg-opacity-75 border rounded-lg bg-background">
          {page && (
            <span
              role="img"
              aria-label={page.title}
              title={page.title}
              className="mr-1"
            >
              {page.emoji}
            </span>
          )}
          {hiddenByFilters && (
            <span
              className="inline-block w-1.5 h-1.5 mb-px mr-1 align-middle rounded-full bg-current"
              title="Some matches are hidden by your filters"
            >
              <span className="sr-only">
                Some matches are hidden by filters.
              </span>
            </span>
          )}
          {count} {count !== 1 ? "Items" : "Item"}{" "}
          {KANJI_COUNT !== count ? "Matched" : ""}
        </div>
      ) : null}
      <KnownBadge />
    </div>
  );
};

export const ItemCountBadge = ({ page }: { page?: BadgePage }) => {
  const result = useKanjiSearchResult();
  const searchSettings = useSearchSettings();
  const { type, text } = searchSettings.textSearch;
  const kanjiChars = [...new Set(text.split("").filter(isKanji))];

  if (result.data?.length == null) {
    return <ItemsCountLayout page={page} count={null} />;
  }

  // Count the tiles the list shows (getFinalResults), not the kanji typed.
  // With no filters every pasted kanji gets a tile, even ones we don't have;
  // with filters only the matches do, and the dot says some were hidden.
  if (type === "multi-kanji" && kanjiChars.length > 0) {
    const shown = getFinalResults(searchSettings, result.data).length;
    return (
      <ItemsCountLayout
        page={page}
        count={shown}
        hiddenByFilters={shown < kanjiChars.length}
      />
    );
  }

  return <ItemsCountLayout page={page} count={result.data.length} />;
};
