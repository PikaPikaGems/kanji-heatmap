import { type ComponentType, lazy, type ReactNode } from "react";
import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { useIsKanjiWorkerReady } from "@/kanji-worker/kanji-worker-hooks";
import { CenteredScreen } from "@/components/error/CenteredScreen";
import { PageNotAvailable } from "@/components/error/PageNotAvailable";
import { DefaultErrorFallback } from "@/components/error/DefaultErrorFallback";
import { useGetAnchorIndexFn } from "@/providers/kanji-representative-word-hooks";
import { ENGINE_FAILED_COPY } from "@/lib/engine/engine-copy";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { useReviewPileByKanji } from "@/lib/engine/use-review-pile";
import { exploreKanjiPageMeta } from "@/lib/pages/nav-links";
import { ControlBar } from "../ListScreen/ControlBar";
import { ItemCountBadge } from "../ListScreen/ControlBar/ItemCountBadge";
import LoadingKanjis from "../ListScreen/KanjiList/LoadingKanjis";
import { SuspendedKanjiList } from "../ListScreen/KanjiList/LazyKanjiList";
import { ListScreenLayout } from "../ListScreen/ListScreenLayout";
import { useEditTileColors } from "./use-edit-tile-colors";
import { MasteryTileColors } from "../MasteryScreen/MasteryTileColors";
import { PileFailedMessage } from "../MasteryScreen/PileFailedMessage";
import { StudyStatusBorders } from "./StudyStatusBorders";
import { TileHintChip } from "./TileHintChip";

const EditPresentationPopover = lazy(() => import("./EditPresentationPopover"));

/** What tells one edit page from another. */
type EditPage = {
  meta: { title: string };
  /** Provides what a tap on the tiles below does (`TileToggleContext`). */
  Toggle: ComponentType<{ children: ReactNode }>;
  Island: ComponentType;
  /** Without the review pile the page can't work, whatever the tile colors. */
  needsPile?: boolean;
};

const EditTiles = ({
  Toggle,
  needsPile,
}: Pick<EditPage, "Toggle" | "needsPile">) => {
  const ready = useIsKanjiWorkerReady();
  const anchorIndexReady = useGetAnchorIndexFn() != null;
  const [tileColors] = useEditTileColors();
  const isMastery = tileColors === "mastery";
  const account = useAccountStatus();
  const pile = useReviewPileByKanji();

  // Mastery colors wait for the anchor index, as on /mastery.
  if (!ready || (isMastery && !anchorIndexReady)) return <LoadingKanjis />;

  // Without the pile every tile would look "New". Only when logged in: logged
  // out, the pile fails too, and uncolored tiles are right.
  if (
    (isMastery || needsPile) &&
    account.kind === "active" &&
    pile.status === "failed"
  ) {
    return (
      <div className="w-full pt-12">
        <PileFailedMessage retry={pile.retry} />
      </div>
    );
  }

  return (
    <Toggle>
      <StudyStatusBorders>
        {isMastery ? (
          <MasteryTileColors>
            <SuspendedKanjiList />
          </MasteryTileColors>
        ) : (
          <SuspendedKanjiList />
        )}
      </StudyStatusBorders>
    </Toggle>
  );
};

/**
 * The `/` grid where a tap on a tile turns its kanji on or off (its bookmark,
 * its place in the review pile). Both live in the account, so builds without
 * the study engine have no such page.
 */
export const EditScreen = ({ meta, Toggle, Island, needsPile }: EditPage) => {
  useHtmlDocumentTitle(meta.title);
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
        badge={
          <ItemCountBadge
            page={{ ...meta, countHref: exploreKanjiPageMeta.href }}
          />
        }
      >
        <EditTiles Toggle={Toggle} needsPile={needsPile} />
      </ListScreenLayout>
      <Island />
      <TileHintChip />
    </>
  );
};
