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
  type NavLinkIcon,
} from "@/lib/pages/nav-links";
import { useSteadyAccountStatus } from "@/lib/engine/use-account-status";
import { useKanjiSearchResult } from "@/kanji-worker/kanji-worker-hooks";
import { cn, isKanji } from "@/lib/utils";
import { useSearchSettings } from "@/providers/search-settings-hooks";
import { KANJI_COUNT } from "@/lib/options/constants";
import { getFinalResults } from "@/lib/results-utils";

/** Shared by every part of the badge that is a link: hover and focus ring. */
const LINK_PART_CN =
  "outline-none transition-colors hover:text-cyan-600 dark:hover:text-neon-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

/**
 * One set's part of the badge: opens its edit page exactly as the sidebar's link
 * does, and is tinted while on that page.
 */
const EditLinkPart = ({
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
        "inline-flex items-center gap-1 py-0.5",
        LINK_PART_CN,
        className,
        isCurrent && currentCn
      )}
    >
      {icon}
      {count}
    </Link>
  );
};

/** The pill around the badge's parts, with a line between them when split. */
const BadgeFrame = ({
  isSplit = false,
  children,
}: {
  isSplit?: boolean;
  children: ReactNode;
}) => (
  <div
    className={cn(
      "inline-flex overflow-hidden text-xs font-extrabold border rounded-full shrink-0 bg-background",
      isSplit && "divide-x border-foreground/30 divide-foreground/30"
    )}
  >
    {children}
  </div>
);

/** The page the badge is on: `/`, /mastery and the edit pages look alike. */
type BadgePage = {
  title: string;
  /** None on the edit pages, whose own part is tinted instead. */
  Icon?: NavLinkIcon;
  /** Tints the count, on /mastery. */
  isCountTinted?: boolean;
  /** Where a tap on the count goes: home, from the edit pages. */
  countHref?: string;
};

/** "🔍 2426 total" or "100 matched"; a link when the page has a `countHref`. */
const CountPart = ({
  page,
  count,
  hiddenByFilters,
}: {
  page?: BadgePage;
  count: number;
  hiddenByFilters: boolean;
}) => {
  const className = cn(
    "inline-flex items-center gap-1 py-0.5 pl-2.5 pr-2 last:pr-2.5 whitespace-nowrap",
    page?.isCountTinted && "bg-foreground/15",
    page?.countHref && LINK_PART_CN
  );
  const content = (
    <>
      {page?.Icon && (
        <span role="img" aria-label={page.title} title={page.title}>
          <page.Icon className="size-3" strokeWidth={2.75} aria-hidden="true" />
        </span>
      )}
      {hiddenByFilters && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current"
          title="Some matches are hidden by your filters"
        >
          <span className="sr-only">Some matches are hidden by filters.</span>
        </span>
      )}
      {count} {count === KANJI_COUNT ? "total" : "matched"}
    </>
  );

  if (page?.countHref) {
    return (
      <Link href={page.countHref} className={className}>
        {content}
        <span className="sr-only">: go to Home</span>
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
};

/**
 * "2426 total | 🔖 7 | 📚 3": the count, then the bookmarks and the review
 * pile in the "Study Status" border colors, zeros included. Only the count
 * until both sets have loaded.
 */
const CountAndSetsBadge = ({ countPart }: { countPart: ReactNode }) => {
  const bookmarks = useEditBookmarksLink();
  const pile = useEditReviewPileLink();
  if (bookmarks.count === undefined || pile.count === undefined) {
    return countPart && <BadgeFrame>{countPart}</BadgeFrame>;
  }

  return (
    <BadgeFrame isSplit>
      {countPart}
      <EditLinkPart
        page={editBookmarksPageMeta.href}
        link={bookmarks}
        label={`${bookmarks.count} bookmarked: edit bookmarks`}
        icon={<Bookmark className="fill-current size-3" aria-hidden="true" />}
        className="px-2 first:pl-2.5 text-green-500"
        currentCn="bg-green-500/20"
      />
      <EditLinkPart
        page={editReviewPilePageMeta.href}
        link={pile}
        label={`${pile.count} in review pile: edit review pile`}
        icon={
          <Layers className="size-3" strokeWidth={2.5} aria-hidden="true" />
        }
        className="pl-2 pr-2.5"
        currentCn="bg-foreground/15"
      />
    </BadgeFrame>
  );
};

/** Both sets live in the account, so logged out the badge is only the count. */
const ItemsCountLayout = ({
  page,
  count,
  hiddenByFilters = false,
}: {
  page?: BadgePage;
  /** Null until the search has an answer. */
  count: number | null;
  /** Filters hid some matches: a dot before the count says so. */
  hiddenByFilters?: boolean;
}) => {
  const isLoggedIn = useSteadyAccountStatus().kind === "active";
  const countPart = count != null && (
    <CountPart page={page} count={count} hiddenByFilters={hiddenByFilters} />
  );

  if (isLoggedIn) return <CountAndSetsBadge countPart={countPart} />;
  return countPart && <BadgeFrame>{countPart}</BadgeFrame>;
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
