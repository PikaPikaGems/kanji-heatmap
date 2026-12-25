import { createContext } from "react";

export type TileToggle = {
  isOn: (kanji: string) => boolean;
  /** `tile` is the tapped button, to place a message at it. */
  toggle: (kanji: string, tile: HTMLElement) => void;
};

/**
 * Makes each tile an on/off button (bookmarks on /bookmarks/edit) instead of a
 * link to the kanji's details. `null` (no provider) keeps opening the details.
 */
export const TileToggleContext = createContext<TileToggle | null>(null);
