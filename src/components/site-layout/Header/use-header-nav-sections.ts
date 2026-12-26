import { useEditBookmarksLink } from "@/hooks/use-bookmarks-search";
import { useVisibleNavSections } from "@/lib/pages/mode-nav-links";
import {
  editBookmarksPageMeta,
  headerNavSections,
  type NavLinkItem,
  type NavLinkSection,
} from "@/lib/pages/nav-links";

/**
 * The sidebar's sections. "Edit Bookmarks" carries the number of bookmarks
 * and opens /bookmarks/edit with all of them filled in as a multi-kanji search.
 */
export const useHeaderNavSections = (): NavLinkSection[] => {
  const sections = useVisibleNavSections(headerNavSections);
  const { count, href } = useEditBookmarksLink();
  const withBookmarks = (link: NavLinkItem): NavLinkItem =>
    link.href === editBookmarksPageMeta.href ? { ...link, href, count } : link;

  return sections.map((section) => ({
    ...section,
    links: section.links.map(withBookmarks),
  }));
};
