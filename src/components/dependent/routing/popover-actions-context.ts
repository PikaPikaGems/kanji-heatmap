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
