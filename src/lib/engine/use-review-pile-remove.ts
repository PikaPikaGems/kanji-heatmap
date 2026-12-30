import { useState } from "react";
import type { ActionStatus } from "@/components/dependent/account/action-status";
import { copyForCode } from "./engine-copy";
import { useEngineApi } from "./use-engine-query";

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
    const result = await api.reviews.pile.remove(kanji);
    if (!result.ok) {
      setAction({ kind: "error", message: copyForCode(result.error.code) });
      return;
    }
    setAction({ kind: "idle" });
    onRemoved?.();
  };

  return { remove, action, hasApi: api != null };
};
