import type { PracticeWord } from "@/components/shared-practice";
import type { PracticeItem } from "./types";

/** The card's words: the main one, then the secondary one when it has one. */
export const promptWords = (item: PracticeItem): PracticeWord[] =>
  item.secondary ? [item, item.secondary] : [item];
