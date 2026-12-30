import { useSyncExternalStore } from "react";

/**
 * Open state of the app-wide Keyboard Shortcuts dialog, and the kanji it was
 * opened from (null outside the kanji drawer). Opened from the sidebar, the
 * page footer and the kanji drawer's note; mounted once in App.
 */
type DialogState = { open: boolean; kanji: string | null };

let state: DialogState = { open: false, kanji: null };
const listeners = new Set<() => void>();

const setState = (next: DialogState) => {
  if (state.open === next.open && state.kanji === next.kanji) return;
  state = next;
  for (const listener of listeners) listener();
};

export const openKeyboardShortcuts = (kanji: string | null = null) =>
  setState({ open: true, kanji });
// Keeps the kanji, so the dialog doesn't change while it fades out.
export const closeKeyboardShortcuts = () => setState({ ...state, open: false });

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useKeyboardShortcutsDialog = () =>
  useSyncExternalStore(subscribe, () => state);
