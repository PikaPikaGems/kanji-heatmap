import { useSyncExternalStore } from "react";

/** A User Preferences section that can start open. */
export type UserPreferencesSection = "presentation" | "kanji-tiles";

/**
 * The app-wide User Preferences dialog (mounted once in App): which section
 * it opened on, or null while closed. The header menu and bottom bar still
 * open their own copies; this one is for links from elsewhere, e.g. the Item
 * Presentation popover's "Customize kanji tiles…".
 */
let openSection: UserPreferencesSection | null = null;
const listeners = new Set<() => void>();

const setOpenSection = (next: UserPreferencesSection | null) => {
  if (openSection === next) return;
  openSection = next;
  for (const listener of listeners) listener();
};

export const openUserPreferences = (section: UserPreferencesSection) =>
  setOpenSection(section);
export const closeUserPreferences = () => setOpenSection(null);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useUserPreferencesSection = () =>
  useSyncExternalStore(subscribe, () => openSection);
