import { lazy } from "react";
import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { useIsKanjiWorkerReady } from "@/kanji-worker/kanji-worker-hooks";
import { PageNotAvailable } from "@/components/error/PageNotAvailable";
import { TileToggleContext } from "@/components/sections/KanjiHoverItem/tile-toggle-context";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { editBookmarksPageMeta } from "@/lib/pages/nav-links";
import { ControlBar } from "../ListScreen/ControlBar";
import { ItemCountBadge } from "../ListScreen/ControlBar/ItemCountBadge";
import LoadingKanjis from "../ListScreen/KanjiList/LoadingKanjis";
import { SuspendedKanjiList } from "../ListScreen/KanjiList/LazyKanjiList";
import { ListScreenLayout } from "../ListScreen/ListScreenLayout";
import { EditIsland } from "./EditIsland";
import { StudyStatusBorders } from "./StudyStatusBorders";
import { useBookmarkToggle } from "./use-bookmark-toggle";

const ItemPresentationPopover = lazy(
  () =>
    import("../ListScreen/ControlBar/ItemPresentation/ItemPresentationPopover")
);

const EditTiles = () => {
  const ready = useIsKanjiWorkerReady();
  const bookmarkToggle = useBookmarkToggle();

  if (!ready) return <LoadingKanjis />;

  return (
    <TileToggleContext.Provider value={bookmarkToggle}>
      <StudyStatusBorders>
        <SuspendedKanjiList />
      </StudyStatusBorders>
    </TileToggleContext.Provider>
  );
};

/**
 * The `/` grid where tapping a tile adds or removes its bookmark. Bookmarks
 * live in the account, so builds without the study engine have no such page.
 */
const EditScreen = () => {
  useHtmlDocumentTitle(editBookmarksPageMeta.title);
  const account = useAccountStatus();

  if (isAccountUiHidden(account)) {
    return (
      <div className="w-full pr-4 mt-14">
        <PageNotAvailable />
      </div>
    );
  }

  return (
    <>
      <ListScreenLayout
        controlBar={<ControlBar Popover={ItemPresentationPopover} />}
        badge={<ItemCountBadge showBookmarked={false} />}
      >
        <EditTiles />
      </ListScreenLayout>
      <EditIsland />
    </>
  );
};

export default EditScreen;
