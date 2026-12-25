import { useSyncExternalStore } from "react";

/**
 * Why the last tap on /bookmarks/edit couldn't save its bookmark, or null. The
 * bottom banner shows it, so it never competes with the other banners.
 */
let message: string | null = null;
const listeners = new Set<() => void>();

export const setBookmarkError = (next: string | null) => {
  if (message === next) return;
  message = next;
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useBookmarkError = () =>
  useSyncExternalStore(subscribe, () => message);
