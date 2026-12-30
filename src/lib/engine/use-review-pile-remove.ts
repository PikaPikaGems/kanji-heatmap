import { useState } from "react";
import type { EngineAPI, ReviewPileItemView } from "engine-contract";
import type { ActionStatus } from "@/components/dependent/account/action-status";
import { copyForCode } from "./engine-copy";
import { isPileItemReviewed } from "./mastery-metrics";
import { mayBeBehind } from "./sync-freshness";
import { useEngineApi } from "./use-engine-query";

/**
 * Whether to ask before removing a pile item: it was reviewed, or this device
 * may not know yet about reviews made on another one (removing would delete
 * those too). Call it on the tap, so it reads the sync status then.
 */
export const asksBeforeRemoving = (
  api: EngineAPI,
  item: ReviewPileItemView
): boolean => isPileItemReviewed(item) || mayBeBehind(api);

/**
 * Removes one kanji from the review pile, with its busy / error state. On
 * success the pile watch flips to "not in pile", so callers that show the pile
 * item need no `onRemoved`.
 */
export const useRemoveFromReviewPile = (
  kanji: string,
  onRemoved?: () => void
) => {
  const api = useEngineApi();
  const [action, setAction] = useState<ActionStatus>({ kind: "idle" });

  const remove = async () => {
    if (!api || action.kind === "busy") return;
    setAction({ kind: "busy" });
    try {
      const result = await api.reviews.pile.remove(kanji);
      if (!result.ok) {
        setAction({ kind: "error", message: copyForCode(result.error.code) });
        return;
      }
    } catch (error) {
      // The engine throws for storage errors other than a full device.
      console.error("Couldn't remove a kanji from the review pile", error);
      setAction({
        kind: "error",
        message: "Something went wrong. Try again.",
      });
      return;
    }
    setAction({ kind: "idle" });
    onRemoved?.();
  };

  /** Clears an error, e.g. when the dialog that shows it closes. */
  const reset = () => setAction({ kind: "idle" });

  return { remove, reset, action, api };
};
