import {
  useEditBookmarksLink,
  useEditReviewPileLink,
} from "@/hooks/use-kanji-set-search";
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
 * many kanji they hold, and open their edit page with all of them filled in
 * as a multi-kanji search.
 */
export const useHeaderNavSections = (): NavLinkSection[] => {
  const sections = useVisibleNavSections(headerNavSections);
  const bookmarks = useEditBookmarksLink();
  const pile = useEditReviewPileLink();
  const withCount = (link: NavLinkItem): NavLinkItem => {
    if (link.href === editBookmarksPageMeta.href) {
      return { ...link, ...bookmarks };
    }
    if (link.href === editReviewPilePageMeta.href) {
      return { ...link, ...pile };
    }
    return link;
  };

  return sections.map((section) => ({
    ...section,
    links: section.links.map(withCount),
  }));
};
