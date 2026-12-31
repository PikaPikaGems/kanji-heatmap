import { useEditBookmarksLink } from "@/hooks/use-kanji-set-search";
import { useReviewPileByKanji } from "@/lib/engine/use-review-pile";
import { useVisibleNavSections } from "@/lib/pages/mode-nav-links";
import {
  editBookmarksPageMeta,
  editReviewPilePageMeta,
  headerNavSections,
  type NavLinkItem,
  type NavLinkSection,
} from "@/lib/pages/nav-links";

/**
 * The sidebar's sections. "Edit Bookmarks" and "Edit Review Pile" carry how
 * many kanji they hold, and "Edit Bookmarks" opens /bookmarks/edit with all of
 * them filled in as a multi-kanji search.
 */
export const useHeaderNavSections = (): NavLinkSection[] => {
  const sections = useVisibleNavSections(headerNavSections);
  const bookmarks = useEditBookmarksLink();
  const pile = useReviewPileByKanji();
  const withCount = (link: NavLinkItem): NavLinkItem => {
    if (link.href === editBookmarksPageMeta.href) {
      return { ...link, ...bookmarks };
    }
    if (link.href === editReviewPilePageMeta.href) {
      // The same number as on the edit page's island.
      const count = pile.status === "loading" ? undefined : pile.byKanji.size;
      return { ...link, count };
    }
    return link;
  };

  return sections.map((section) => ({
    ...section,
    links: section.links.map(withCount),
  }));
};
