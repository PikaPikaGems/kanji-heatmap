import { useShowBookmarkFilterToggle } from "@/lib/engine/use-bookmark-filter-toggle";
import { useUrlLocation } from "@/hooks/routing-hooks";
import { editBookmarksPageMeta } from "@/lib/pages/nav-links";
import { FilterToggleRow } from "./FilterToggleRow";

/**
 * Hidden in builds without the study engine (bookmarks live in the account),
 * and on /edit, where a tile would vanish as soon as it is un-bookmarked.
 */
export const BookmarkedOnlyFilterToggle = ({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => {
  const show = useShowBookmarkFilterToggle();
  const location = useUrlLocation();
  if (!show || location === editBookmarksPageMeta.href) return null;

  return (
    <FilterToggleRow
      id="filter-bookmarked-only"
      label="Bookmarked only"
      checked={checked}
      onChange={onChange}
    />
  );
};
