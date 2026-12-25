import { createContext } from "react";

export type TileToggle = {
  isOn: (kanji: string) => boolean;
  toggle: (kanji: string) => void;
};

/**
 * Makes each tile an on/off button (bookmarks on /bookmarks/edit) instead of a
 * link to the kanji's details. `null` (no provider) keeps opening the details.
 */
export const TileToggleContext = createContext<TileToggle | null>(null);
