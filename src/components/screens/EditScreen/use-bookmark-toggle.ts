import { useEffect, useRef } from "react";
import type { TileToggle } from "@/components/sections/KanjiHoverItem/tile-toggle-context";
import { setBookmarkError } from "@/lib/engine/bookmark-error";
import { useWriteBlocker } from "@/lib/engine/data-download";
import { downloadNow } from "@/lib/engine/data-download-dialog";
import {
  copyForCode,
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
import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { openWriteBlockedDialog } from "@/lib/engine/write-blocked-dialog";
import { clearBookmarkHint, showBookmarkHint } from "./bookmark-hint";

/** The app's own dialog for each reason a bookmark can't be saved. */
const BLOCKER_DIALOGS: Partial<Record<WriteBlocker, () => void>> = {
  "signed-out": openLoginDialog,
  recovery: openRecoveryDialog,
  "not-downloaded": () => void downloadNow(),
  entitlement_expired: openWriteBlockedDialog,
  outbox_full: openSyncNowDialog,
  outbox_stale: openSyncNowDialog,
};

/**
 * Keeps the hint below the fixed control bar and its "2426 Items" badge, for
 * tiles in the first row or scrolled partly under the bar.
 */
const HINT_MIN_TOP_PX = 132;

/** Adds or removes one kanji's bookmark per tap, saved right away. */
export const useBookmarkToggle = (): TileToggle => {
  const api = useEngineApi();
  const account = useAccountStatus();
  const blocker = useWriteBlocker();
  const bookmarks = useBookmarkedKanji();
  // Kanji still being saved: a second tap would read the old bookmark state.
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
      setBookmarkError(null);
      clearBookmarkHint();
    };
  }, []);

  const showSaveError = (kanji: string, reason: string) => {
    if (isOpen.current) setBookmarkError(`Couldn't save ${kanji}. ${reason}`);
  };

  const save = async (kanji: string, tile: HTMLElement) => {
    if (!api || saving.current.has(kanji)) return;
    saving.current.add(kanji);
    const isRemoving = bookmarks.kanji.has(kanji);
    // Measured before saving: the tile can scroll out of the list meanwhile.
    const { left, top, width } = tile.getBoundingClientRect();
    const x = left + width / 2 + window.scrollX;
    const y = Math.max(top, HINT_MIN_TOP_PX) + window.scrollY;
    try {
      const result = isRemoving
        ? await api.bookmarks.remove(kanji)
        : await api.bookmarks.add(kanji);
      if (!result.ok) {
        return showSaveError(kanji, copyForCode(result.error.code));
      }
      if (isOpen.current) {
        showBookmarkHint({
          kanji,
          change: isRemoving ? "removed" : "added",
          x,
          y,
        });
      }
    } catch (error) {
      // The engine throws for storage errors other than a full device.
      console.error("Couldn't save a bookmark", error);
      showSaveError(kanji, "Something went wrong. Try again.");
    } finally {
      saving.current.delete(kanji);
    }
  };

  const toggle = (kanji: string, tile: HTMLElement) => {
    if (blocker === "loading") return;
    setBookmarkError(null);
    if (blocker) {
      const openDialog = BLOCKER_DIALOGS[blocker];
      if (openDialog) return openDialog();
      // Also "unavailable", but a reload helps here, not a browser update.
      if (account.kind === "error") return setBookmarkError(ENGINE_FAILED_COPY);
      return setBookmarkError(
        blocker === "unavailable"
          ? UPDATE_BROWSER_COPY
          : copyForWriteBlocker(blocker)
      );
    }
    // After the blockers: bookmarks also stay loading until the account's data
    // has downloaded, and that has its own dialog.
    if (bookmarks.status === "loading") return;
    if (bookmarks.status !== "ready") {
      return setBookmarkError("Couldn't load your bookmarks.");
    }
    void save(kanji, tile);
  };

  return { isOn: (kanji) => bookmarks.kanji.has(kanji), toggle };
};
