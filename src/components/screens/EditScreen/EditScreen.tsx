import { lazy } from "react";
import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { useIsKanjiWorkerReady } from "@/kanji-worker/kanji-worker-hooks";
import { CenteredScreen } from "@/components/error/CenteredScreen";
import { PageNotAvailable } from "@/components/error/PageNotAvailable";
import { DefaultErrorFallback } from "@/components/error/DefaultErrorFallback";
import { useGetAnchorIndexFn } from "@/providers/kanji-representative-word-hooks";
import { TileToggleContext } from "@/components/sections/KanjiHoverItem/tile-toggle-context";
import { ENGINE_FAILED_COPY } from "@/lib/engine/engine-copy";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { useReviewPileByKanji } from "@/lib/engine/use-review-pile";
import { editBookmarksPageMeta } from "@/lib/pages/nav-links";
import { ControlBar } from "../ListScreen/ControlBar";
import { ItemCountBadge } from "../ListScreen/ControlBar/ItemCountBadge";
import LoadingKanjis from "../ListScreen/KanjiList/LoadingKanjis";
import { SuspendedKanjiList } from "../ListScreen/KanjiList/LazyKanjiList";
import { ListScreenLayout } from "../ListScreen/ListScreenLayout";
import { BookmarkHintChip } from "./BookmarkHintChip";
import { EditIsland } from "./EditIsland";
import { useEditTileColors } from "./use-edit-tile-colors";
import { MasteryTileColors } from "../MasteryScreen/MasteryTileColors";
import { PileFailedMessage } from "../MasteryScreen/PileFailedMessage";
import { StudyStatusBorders } from "./StudyStatusBorders";
import { useBookmarkToggle } from "./use-bookmark-toggle";

const EditPresentationPopover = lazy(() => import("./EditPresentationPopover"));

const EditTiles = () => {
  const ready = useIsKanjiWorkerReady();
  const anchorIndexReady = useGetAnchorIndexFn() != null;
  const [tileColors] = useEditTileColors();
  const bookmarkToggle = useBookmarkToggle();
  const isMastery = tileColors === "mastery";
  const account = useAccountStatus();
  const pile = useReviewPileByKanji();

  // Mastery colors wait for the anchor index, as on /mastery.
  if (!ready || (isMastery && !anchorIndexReady)) return <LoadingKanjis />;

  // Without the pile every tile would look "New". Only when logged in: logged
  // out, the pile fails too, and uncolored tiles are right.
  if (isMastery && account.kind === "active" && pile.status === "failed") {
    return (
      <div className="w-full pt-12">
        <PileFailedMessage retry={pile.retry} />
      </div>
    );
  }

  return (
    <TileToggleContext.Provider value={bookmarkToggle}>
      <StudyStatusBorders>
        {isMastery ? (
          <MasteryTileColors>
            <SuspendedKanjiList />
          </MasteryTileColors>
        ) : (
          <SuspendedKanjiList />
        )}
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

  if (account.kind === "unavailable" && account.reason === "failed") {
    return (
      <CenteredScreen>
        <DefaultErrorFallback message={ENGINE_FAILED_COPY} />
      </CenteredScreen>
    );
  }

  if (account.kind === "unavailable" && account.reason === "not-included") {
    return (
      <CenteredScreen>
        <PageNotAvailable />
      </CenteredScreen>
    );
  }

  return (
    <>
      <ListScreenLayout
        controlBar={<ControlBar Popover={EditPresentationPopover} />}
        badge={<ItemCountBadge page={editBookmarksPageMeta} />}
      >
        <EditTiles />
      </ListScreenLayout>
      <EditIsland />
      <BookmarkHintChip />
    </>
  );
};

export default EditScreen;
