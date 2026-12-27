import { useLocalStorageFlag } from "@/hooks/use-local-storage";

const SINGLE_COLUMN_VIEW_KEY = "kanji-drawer-single-column";

/**
 * "Single Column View" at the bottom of the kanji drawer (off by default):
 * wider screens get the phone layout, one scrolling column with the reference
 * card as its first section.
 */
export const useSingleColumnView = () =>
  useLocalStorageFlag(SINGLE_COLUMN_VIEW_KEY);
