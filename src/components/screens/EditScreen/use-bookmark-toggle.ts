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

/** The app's own dialog for each reason a bookmark can't be saved. */
const BLOCKER_DIALOGS: Partial<Record<WriteBlocker, () => void>> = {
  "signed-out": openLoginDialog,
  recovery: openRecoveryDialog,
  "not-downloaded": () => void downloadNow(),
  entitlement_expired: openWriteBlockedDialog,
  outbox_full: openSyncNowDialog,
  outbox_stale: openSyncNowDialog,
};

/** Adds or removes one kanji's bookmark per tap, saved right away. */
export const useBookmarkToggle = (): TileToggle => {
  const api = useEngineApi();
  const account = useAccountStatus();
  const blocker = useWriteBlocker();
  const bookmarks = useBookmarkedKanji();
  // Kanji still being saved: a second tap would read the old bookmark state.
  const saving = useRef(new Set<string>());

  // Effect needed: the message lives in an external store (the bottom banner
  // reads it), so it has to be cleared when the screen goes away.
  useEffect(() => () => setBookmarkError(null), []);

  const save = async (kanji: string) => {
    if (!api || saving.current.has(kanji)) return;
    saving.current.add(kanji);
    const result = bookmarks.kanji.has(kanji)
      ? await api.bookmarks.remove(kanji)
      : await api.bookmarks.add(kanji);
    saving.current.delete(kanji);
    if (!result.ok) {
      setBookmarkError(
        `Couldn't save ${kanji}. ${copyForCode(result.error.code)}`
      );
    }
  };

  const toggle = (kanji: string) => {
    if (blocker === "loading" || bookmarks.status === "loading") return;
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
    if (bookmarks.status !== "ready") {
      return setBookmarkError("Couldn't load your bookmarks.");
    }
    void save(kanji);
  };

  return { isOn: (kanji) => bookmarks.kanji.has(kanji), toggle };
};
