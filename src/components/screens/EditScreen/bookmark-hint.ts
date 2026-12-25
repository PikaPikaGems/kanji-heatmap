import { useSyncExternalStore } from "react";

export type BookmarkHint = {
  kanji: string;
  change: "added" | "removed";
  /** The middle of the tapped tile's top edge, in page coordinates. */
  x: number;
  y: number;
  /** New for every hint, so the chip's animation replays. */
  key: number;
};

/**
 * The last saved tap on /bookmarks/edit, while its chip shows. A store rather
 * than state beside the toggle: that would re-render every tile per hint.
 */
let hint: BookmarkHint | null = null;
let lastKey = 0;
const listeners = new Set<() => void>();

const setHint = (next: BookmarkHint | null) => {
  if (hint === next) return;
  hint = next;
  for (const listener of listeners) listener();
};

export const showBookmarkHint = (next: Omit<BookmarkHint, "key">) => {
  lastKey += 1;
  setHint({ ...next, key: lastKey });
};

export const clearBookmarkHint = () => setHint(null);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useBookmarkHint = () =>
  useSyncExternalStore(subscribe, () => hint);
