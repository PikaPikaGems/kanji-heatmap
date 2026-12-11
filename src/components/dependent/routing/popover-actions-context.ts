import { createContext, useContext } from "react";

/**
 * Whether part popovers (radicals, components) show their actions: learn
 * more, search by it, open the kanji. The game's kanji info modal turns them
 * off, so its popovers say what a part is without leading anywhere else.
 */
export const PopoverActionsContext = createContext(true);

export const usePopoverActions = () => useContext(PopoverActionsContext);
