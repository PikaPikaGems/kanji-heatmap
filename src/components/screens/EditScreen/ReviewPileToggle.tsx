import { type ReactNode, useState } from "react";
import { RemoveFromPileDialog } from "@/components/dependent/review-pile/RemoveFromPileDialog";
import { TileToggleContext } from "@/components/sections/KanjiHoverItem/tile-toggle-context";
import { setEditError } from "@/lib/engine/edit-error";
import { copyForCode } from "@/lib/engine/engine-copy";
import { isPileItemReviewed } from "@/lib/engine/mastery-metrics";
import { indexToPileWords } from "@/lib/engine/retired-words";
import { useReviewPileByKanji } from "@/lib/engine/use-review-pile";
import { copyForAddError } from "@/lib/engine/use-review-pile-add";
import { useEngineApi } from "@/lib/engine/use-engine-query";
import { asksBeforeRemoving } from "@/lib/engine/use-review-pile-remove";
import { useGetAnchorIndexFn } from "@/providers/kanji-representative-word-hooks";
import { tileSpot, type TileSpot } from "./tile-hint";
import { useTileSave } from "./use-tile-save";

/**
 * The kanji the dialog asks about. Kept while it closes, when the kanji may
 * have left the pile (`isReviewed` is from the tap).
 */
type Asking = {
  open: boolean;
  kanji: string;
  isReviewed: boolean;
  spot: TileSpot;
};

/**
 * Tiles below add their kanji to the review pile or remove it, saved right
 * away. Removing asks first when there can be reviews to lose. A kanji without
 * an anchor word has nothing to be reviewed with: its tile is hatched and a tap
 * says why.
 */
export const ReviewPileToggle = ({ children }: { children: ReactNode }) => {
  const api = useEngineApi();
  const pile = useReviewPileByKanji();
  const getAnchors = useGetAnchorIndexFn();
  const { checkCanSave, save, showHint } = useTileSave();
  const [asking, setAsking] = useState<Asking | null>(null);

  const isUnavailable = (kanji: string) =>
    getAnchors != null && !getAnchors(kanji) && !pile.byKanji.has(kanji);

  const toggle = (kanji: string, tile: HTMLElement) => {
    // Before the blockers: logging in wouldn't help.
    if (isUnavailable(kanji)) {
      return showHint({ kanji, kind: "no-word", ...tileSpot(tile) });
    }
    if (!checkCanSave()) return;
    // After the blockers: the pile also stays loading until the account's data
    // has downloaded, and that has its own dialog.
    if (pile.status === "loading") return;
    if (pile.status !== "ready") {
      return setEditError("Couldn't load your review pile.");
    }

    const item = pile.byKanji.get(kanji);
    if (api && item && asksBeforeRemoving(api, item)) {
      return setAsking({
        open: true,
        kanji,
        isReviewed: isPileItemReviewed(item),
        spot: tileSpot(tile),
      });
    }
    if (item) {
      return void save(kanji, tile, {
        hint: "pile-removed",
        run: async (api) => {
          const result = await api.reviews.pile.remove(kanji);
          return result.ok ? null : copyForCode(result.error.code);
        },
      });
    }

    const anchors = getAnchors?.(kanji);
    if (!anchors) {
      return setEditError("Words are still loading. Try again in a moment.");
    }
    void save(kanji, tile, {
      hint: "pile-added",
      run: async (api) => {
        const result = await api.reviews.pile.add({
          kanji,
          ...indexToPileWords(anchors),
        });
        return result.ok ? null : copyForAddError(result.error);
      },
    });
  };

  // Live: a sync can bring reviews in while the dialog is open.
  const askingItem = asking && pile.byKanji.get(asking.kanji);

  return (
    <>
      <TileToggleContext.Provider
        value={{
          isOn: (kanji) => pile.byKanji.has(kanji),
          isUnavailable,
          toggle,
        }}
      >
        {children}
      </TileToggleContext.Provider>
      {asking && (
        <RemoveFromPileDialog
          kanji={asking.kanji}
          isReviewed={
            askingItem ? isPileItemReviewed(askingItem) : asking.isReviewed
          }
          open={asking.open}
          onOpenChange={(open) => setAsking({ ...asking, open })}
          onRemoved={() => {
            setAsking({ ...asking, open: false });
            showHint({
              kanji: asking.kanji,
              kind: "pile-removed",
              ...asking.spot,
            });
          }}
        />
      )}
    </>
  );
};
