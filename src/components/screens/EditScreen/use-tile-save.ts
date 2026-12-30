import { useEffect, useRef } from "react";
import type { EngineAPI } from "engine-contract";
import { useWriteBlocker } from "@/lib/engine/data-download";
import { downloadNow } from "@/lib/engine/data-download-dialog";
import { setEditError } from "@/lib/engine/edit-error";
import {
  copyForWriteBlocker,
  ENGINE_FAILED_COPY,
  UPDATE_BROWSER_COPY,
} from "@/lib/engine/engine-copy";
import { openLoginDialog } from "@/lib/engine/login-dialog";
import { openRecoveryDialog } from "@/lib/engine/recovery-dialog";
import { openSyncNowDialog } from "@/lib/engine/sync-now-dialog";
import {
  useAccountStatus,
  type WriteBlocker,
} from "@/lib/engine/use-account-status";
import { useEngineApi } from "@/lib/engine/use-engine-query";
import { openWriteBlockedDialog } from "@/lib/engine/write-blocked-dialog";
import {
  clearTileHint,
  showTileHint,
  type TileHint,
  type TileHintKind,
  tileSpot,
} from "./tile-hint";

/** The app's own dialog for each reason a tap can't be saved. */
const BLOCKER_DIALOGS: Partial<Record<WriteBlocker, () => void>> = {
  "signed-out": openLoginDialog,
  recovery: openRecoveryDialog,
  "not-downloaded": () => void downloadNow(),
  entitlement_expired: openWriteBlockedDialog,
  outbox_full: openSyncNowDialog,
  outbox_stale: openSyncNowDialog,
};

type TileChange = {
  /** Saves the change; resolves to why it couldn't, or null once saved. */
  run: (api: EngineAPI) => Promise<string | null>;
  /** The chip shown over the tile once it is saved. */
  hint: TileHintKind;
};

/**
 * What every edit page's taps share: the reason nothing can be saved right
 * now, one save at a time per kanji, and the hint or error that follows.
 */
export const useTileSave = () => {
  const api = useEngineApi();
  const account = useAccountStatus();
  const blocker = useWriteBlocker();
  // Kanji still being saved: a second tap would read the old state.
  const saving = useRef(new Set<string>());
  const isOpen = useRef(false);

  // Effect needed: the error and the hint live in external stores (the bottom
  // banner and the chip read them), so they have to be cleared when the screen
  // goes away. A save that ends after that stays quiet, or its message would
  // show on other pages.
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
      setEditError(null);
      clearTileHint();
    };
  }, []);

  /** Whether a tap can be saved now. If not, shows why. */
  const checkCanSave = (): boolean => {
    if (blocker === "loading") return false;
    setEditError(null);
    if (!blocker) return true;

    const openDialog = BLOCKER_DIALOGS[blocker];
    if (openDialog) {
      openDialog();
      return false;
    }
    // Also "unavailable", but a reload helps here, not a browser update.
    if (account.kind === "error") {
      setEditError(ENGINE_FAILED_COPY);
      return false;
    }
    setEditError(
      blocker === "unavailable"
        ? UPDATE_BROWSER_COPY
        : copyForWriteBlocker(blocker)
    );
    return false;
  };

  /** Shows a hint, unless the page was left while its change was saving. */
  const showHint = (hint: Omit<TileHint, "key">) => {
    if (isOpen.current) showTileHint(hint);
  };

  const save = async (
    kanji: string,
    tile: HTMLElement,
    { run, hint }: TileChange
  ) => {
    if (!api || saving.current.has(kanji)) return;
    saving.current.add(kanji);
    const spot = tileSpot(tile);
    const showError = (reason: string) => {
      if (isOpen.current) setEditError(`Couldn't save ${kanji}. ${reason}`);
    };
    try {
      const failure = await run(api);
      if (failure !== null) return showError(failure);
      showHint({ kanji, kind: hint, ...spot });
    } catch (error) {
      // The engine throws for storage errors other than a full device.
      console.error(`Couldn't save a tap (${hint})`, error);
      showError("Something went wrong. Try again.");
    } finally {
      saving.current.delete(kanji);
    }
  };

  return { checkCanSave, save, showHint };
};
