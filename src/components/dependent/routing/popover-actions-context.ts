import { createContext, useContext } from "react";

/**
 * Whether popovers lead elsewhere: part popovers (radicals, components) show
 * their actions (learn more, search by it, open the kanji), word popovers
 * link their kanji and list "Explore in the wild", and anchor words show
 * their Links row. The game's kanji info modal turns them off, so a player
 * stays in the round.
 */
export const PopoverActionsContext = createContext(true);

export const usePopoverActions = () => useContext(PopoverActionsContext);

export type ShowKanji = (kanji: string, keyword: string) => void;

/**
 * Inside a game's modal: swaps that modal for a kanji's info modal, so a
 * kanji tapped in it never opens a second modal on top. Null outside one.
 */
export const ShowKanjiContext = createContext<ShowKanji | null>(null);

export const useShowKanji = () => useContext(ShowKanjiContext);

export type ShowAnchorDetails = (kanji: string, word: string) => void;

/**
 * Inside a game's kanji info modal: opens a word's "⚓️ View Details" in a modal
 * that one holds. A word's own modal would vanish with the word, when a kanji
 * tapped in it swaps what the kanji info modal shows. Null outside one.
 */
export const ShowAnchorDetailsContext = createContext<ShowAnchorDetails | null>(
  null
);

export const useShowAnchorDetails = () => useContext(ShowAnchorDetailsContext);
