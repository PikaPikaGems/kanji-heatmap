import { createContext } from "react";

export type TileToggle = {
  isOn: (kanji: string) => boolean;
  /** Can't be turned on at all: its tile is hatched. A tap still reports. */
  isUnavailable?: (kanji: string) => boolean;
  /** `tile` is the tapped button, to place a message at it. */
  toggle: (kanji: string, tile: HTMLElement) => void;
};

/**
 * Makes each tile an on/off button (bookmarks on /bookmarks/edit, the review
 * pile on /review-pile/edit) instead of a link to the kanji's details. `null` (no provider) keeps opening the details.
 */
export const TileToggleContext = createContext<TileToggle | null>(null);
