import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { useKanjiSearchResult } from "@/kanji-worker/kanji-worker-hooks";
import { isKanji } from "@/lib/utils";
import { useSearchSettings } from "@/providers/search-settings-hooks";
import { KANJI_COUNT } from "@/lib/options/constants";
import { getFinalResults } from "@/lib/results-utils";

const KnownBadge = () => {
  const knownCount = useBookmarkedKanji().kanji.size;

  return (
    <>
      {knownCount > 0 && (
        <div className="px-2 text-xs font-extrabold text-green-500 bg-opacity-75 border rounded-lg border-green-500/50 bg-background">
          ✓ {knownCount} Bookmarked
        </div>
      )}
    </>
  );
};

const ItemsCountLayout = ({
  count,
  hiddenByFilters = false,
  showBookmarked,
}: {
  count: number | null;
  /** Filters hid some matches: a dot in the chip says so. */
  hiddenByFilters?: boolean;
  showBookmarked: boolean;
}) => {
  return (
    // Always absolute so this never joins the ControlBar flex row and
    // squeezes the sort/presentation icon buttons out of view.
    <div className="absolute top-[50px] flex flex-wrap gap-1">
      {count != null ? (
        <div className="px-2 text-xs font-extrabold bg-opacity-75 border rounded-lg bg-background">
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
      {showBookmarked && <KnownBadge />}
    </div>
  );
};

export const ItemCountBadge = ({
  showBookmarked = true,
}: {
  /**
   * The "✓ 50 Bookmarked" chip; /bookmarks/edit shows that count in its island.
   */
  showBookmarked?: boolean;
}) => {
  const result = useKanjiSearchResult();
  const searchSettings = useSearchSettings();
  const { type, text } = searchSettings.textSearch;
  const kanjiChars = [...new Set(text.split("").filter(isKanji))];

  if (result.data?.length == null) {
    return <ItemsCountLayout count={null} showBookmarked={showBookmarked} />;
  }

  // Count the tiles the list shows (getFinalResults), not the kanji typed.
  // With no filters every pasted kanji gets a tile, even ones we don't have;
  // with filters only the matches do, and the dot says some were hidden.
  if (type === "multi-kanji" && kanjiChars.length > 0) {
    const shown = getFinalResults(searchSettings, result.data).length;
    return (
      <ItemsCountLayout
        count={shown}
        hiddenByFilters={shown < kanjiChars.length}
        showBookmarked={showBookmarked}
      />
    );
  }

  return (
    <ItemsCountLayout
      count={result.data.length}
      showBookmarked={showBookmarked}
    />
  );
};
