import { useSyncExternalStore } from "react";

/**
 * Why the last tap on an edit page (/bookmarks/edit, /review-pile/edit)
 * couldn't be saved, or null. The bottom banner shows it, so it never competes
 * with the other banners.
 */
let message: string | null = null;
const listeners = new Set<() => void>();

export const setEditError = (next: string | null) => {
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

export const useEditError = () =>
  useSyncExternalStore(subscribe, () => message);
