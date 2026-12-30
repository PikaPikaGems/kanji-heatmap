import type { ReactNode } from "react";
import { Bookmark, House, Layers } from "lucide-react";
import { Link } from "@/components/dependent/routing";
import {
  ISLAND_ITEM_CN,
  IslandFrame,
} from "@/components/site-layout/IslandFrame";
import {
  type KanjiSetSearch,
  useBookmarksSearch,
  useReviewPileSearch,
} from "@/hooks/use-kanji-set-search";
import { totalDue, useDueCount } from "@/lib/engine/use-due-count";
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
 * Fills the search with a set of kanji (the bookmarks, the review pile). On
 * only while the search is exactly the current set, so taking one out turns it
 * off; tapping it while on clears the search. With nothing to show, it only
 * clears the search.
 */
const KanjiSetSearchButton = ({
  set: { count, search },
  name,
  icon,
}: {
  set: KanjiSetSearch;
  /** What the set is called: "Show my {name}", "no {name}". */
  name: string;
  icon: ReactNode;
}) => {
  const { textSearch } = useSearchSettings();
  const dispatch = useSearchSettingsDispatch();
  const isOn = !!count && hasSameKanji(textSearch, search);
  const canClear = isOn || (count === 0 && textSearch.text !== "");

  return (
    <button
      type="button"
      aria-label={
        count === 0
          ? `Clear search (no ${name})`
          : `Show my ${name}${count === undefined ? "" : ` (${count})`}`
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
      {icon}
      {/* Room for two digits, so the pill doesn't resize as the number loads. */}
      <span className="min-w-[2ch]">
        {count !== undefined && (
          <span className="animate-fade-in-fast">{count}</span>
        )}
      </span>
    </button>
  );
};

const IslandDivider = () => (
  <span
    aria-hidden="true"
    className="w-0.5 h-5 mx-0.5 rounded-full bg-foreground/15"
  />
);

const HomeLink = () => (
  <Link
    href={exploreKanjiPageMeta.href}
    aria-label="Home"
    className={cn(
      ISLAND_ITEM_CN,
      // Wider than w-9: the same 20px around the icon as in the other half.
      "w-11 text-muted-foreground hover:text-foreground"
    )}
  >
    <House className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
  </Link>
);

/** /bookmarks/edit's own island: home (`/`), and the bookmarks search. */
export const EditBookmarksIsland = () => {
  const search = useBookmarksSearch();

  return (
    <IslandFrame label="Edit bookmarks">
      <HomeLink />
      <IslandDivider />
      <KanjiSetSearchButton
        set={search}
        name="bookmarks"
        icon={<Bookmark className="fill-current size-3.5" aria-hidden="true" />}
      />
    </IslandFrame>
  );
};

/** "12 due": each kanji adds up to three cards, all due right away. */
const DueCount = () => {
  const due = useDueCount();
  if (due == null) return null;

  return (
    <>
      <IslandDivider />
      <span className="px-3 text-xs font-extrabold whitespace-nowrap animate-fade-in-fast">
        {totalDue(due)} due
      </span>
    </>
  );
};

/** /review-pile/edit's own island: home, the pile search and the cards due. */
export const EditReviewPileIsland = () => {
  const search = useReviewPileSearch();

  return (
    <IslandFrame label="Edit review pile">
      <HomeLink />
      <IslandDivider />
      <KanjiSetSearchButton
        set={search}
        name="review pile"
        icon={<Layers className="size-3.5" aria-hidden="true" />}
      />
      <DueCount />
    </IslandFrame>
  );
};
