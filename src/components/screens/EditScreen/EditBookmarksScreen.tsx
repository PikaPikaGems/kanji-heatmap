import { editBookmarksPageMeta } from "@/lib/pages/nav-links";
import { BookmarkToggle } from "./BookmarkToggle";
import { EditBookmarksIsland } from "./EditIsland";
import { EditScreen } from "./EditScreen";

/** /bookmarks/edit: a tap adds or removes the kanji's bookmark. */
const EditBookmarksScreen = () => (
  <EditScreen
    meta={editBookmarksPageMeta}
    Toggle={BookmarkToggle}
    Island={EditBookmarksIsland}
  />
);

export default EditBookmarksScreen;
