import { useBookmarksSearch } from "@/hooks/use-bookmarks-search";
import { useVisibleNavSections } from "@/lib/pages/mode-nav-links";
import {
  editBookmarksPageMeta,
  headerNavSections,
  type NavLinkItem,
  type NavLinkSection,
} from "@/lib/pages/nav-links";
import { toSearchParams } from "@/lib/settings/search-settings-adapter";

/**
 * The sidebar's sections. "Edit Bookmarks" carries the number of bookmarks
 * and opens /edit with all of them filled in as a multi-kanji search.
 */
export const useHeaderNavSections = (): NavLinkSection[] => {
  const sections = useVisibleNavSections(headerNavSections);
  const { count, search } = useBookmarksSearch();
  if (count === 0) return sections;

  const params = toSearchParams(new URLSearchParams(), "textSearch", search);
  const withBookmarks = (link: NavLinkItem): NavLinkItem =>
    link.href === editBookmarksPageMeta.href
      ? {
          ...link,
          href: `${link.href}?${params}`,
          title: `${link.title} (${count})`,
        }
      : link;

  return sections.map((section) => ({
    ...section,
    links: section.links.map(withBookmarks),
  }));
};
