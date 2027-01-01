import type { ReactNode } from "react";
import { Bookmark, Layers } from "lucide-react";
import { Link } from "@/components/dependent/routing/router-adapter";
import { useLocation } from "@/components/dependent/routing/router-hooks";
import {
  type EditLink,
  useEditBookmarksLink,
  useEditReviewPileLink,
} from "@/hooks/use-kanji-set-search";
import {
  editBookmarksPageMeta,
  editReviewPilePageMeta,
} from "@/lib/pages/nav-links";
import { useSteadyAccountStatus } from "@/lib/engine/use-account-status";
import { useKanjiSearchResult } from "@/kanji-worker/kanji-worker-hooks";
import { cn, isKanji } from "@/lib/utils";
import { useSearchSettings } from "@/providers/search-settings-hooks";
import { KANJI_COUNT } from "@/lib/options/constants";
import { getFinalResults } from "@/lib/results-utils";

/**
 * One half of the badge: opens its edit page exactly as the sidebar's link
 * does, and is tinted while on that page.
 */
const EditLinkHalf = ({
  page,
  link: { count, href },
  label,
  icon,
  className,
  currentCn,
}: {
  page: string;
  link: EditLink;
  label: string;
  icon: ReactNode;
  className: string;
  /** The tint while on `page`. */
  currentCn: string;
}) => {
  const [location] = useLocation();
  const isCurrent = location === page;

  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={isCurrent ? "page" : undefined}
      className={cn(
        "inline-flex items-center gap-1 py-0.5 outline-none transition-colors hover:text-cyan-600 dark:hover:text-neon-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        className,
        isCurrent && currentCn
      )}
    >
      {icon}
      {count}
    </Link>
  );
};

/**
 * "🔖 7 | 📚 3": the bookmarks and the review pile, in the "Study Status"
 * border colors, zeros included. Shown once both have loaded.
 */
const StudySetsBadge = () => {
  const bookmarks = useEditBookmarksLink();
  const pile = useEditReviewPileLink();
  if (bookmarks.count === undefined || pile.count === undefined) return null;

  return (
    <div className="inline-flex overflow-hidden text-xs font-extrabold border divide-x rounded-full border-foreground/30 divide-foreground/30 bg-background">
      <EditLinkHalf
        page={editBookmarksPageMeta.href}
        link={bookmarks}
        label={`${bookmarks.count} bookmarked: edit bookmarks`}
        icon={<Bookmark className="fill-current size-3" aria-hidden="true" />}
        className="pl-2.5 pr-2 text-green-500"
        currentCn="bg-green-500/20"
      />
      <EditLinkHalf
        page={editReviewPilePageMeta.href}
        link={pile}
        label={`${pile.count} in review pile: edit review pile`}
        icon={
          <Layers className="size-3" strokeWidth={2.5} aria-hidden="true" />
        }
        className="pl-2 pr-2.5"
        currentCn="bg-foreground/15"
      />
    </div>
  );
};

/** Both sets live in the account, so logged out there is no badge. */
const AccountStudySetsBadge = () => {
  const isLoggedIn = useSteadyAccountStatus().kind === "active";
  return isLoggedIn ? <StudySetsBadge /> : null;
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
    <div className="flex gap-2 shrink-0">
      {count != null ? (
        <div className="px-2 py-0.5 text-xs font-extrabold bg-opacity-75 border rounded-full bg-background">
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
          {count} {count === KANJI_COUNT ? "total" : "matched"}
        </div>
      ) : null}
      <AccountStudySetsBadge />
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
