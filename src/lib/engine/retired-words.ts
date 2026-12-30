import type { ReviewPileItemView } from "engine-contract";
import type {
  AnchorIndexEntry,
  AnchorWordBasics,
  KanjiAnchorWords,
} from "@/lib/kanji/anchor-words";
import type { PileWords } from "./use-review-pile-add";

/**
 * A review-pile word that is no longer one of its kanji's anchor words. A
 * pile item keeps the words it was added with, so the site choosing better
 * anchor words later leaves the item asking about the old ones.
 */
export type RetiredWord = {
  kanji: string;
  word: string;
  /** The kanji's anchor words now; null when it has none to switch to. */
  newWords: PileWords | null;
};

/** The words a pile item would be added with now. */
export const toPileWords = (
  anchors: KanjiAnchorWords<AnchorWordBasics>
): PileWords => ({
  word: anchors.main.word,
  ...(anchors.secondary ? { secondaryWord: anchors.secondary.word } : {}),
});

/** `toPileWords` from the anchor index, which is there without a request. */
export const indexToPileWords = ({
  word,
  secondary,
}: AnchorIndexEntry): PileWords => ({
  word,
  ...(secondary ? { secondaryWord: secondary } : {}),
});

/**
 * `word` as a retired word of `kanji`, or null while it is one of
 * `current`, the kanji's anchor words now (null: it has none).
 */
export const retiredWord = (
  kanji: string,
  word: string,
  current: PileWords | null
): RetiredWord | null => {
  if (current?.word === word || current?.secondaryWord === word) return null;
  return { kanji, word, newWords: current };
};

/** A pile item's words (main, then secondary). */
export const pileItemWords = (item: ReviewPileItemView): string[] =>
  item.secondary ? [item.word, item.secondary.word] : [item.word];

/** The pile item's words that are no longer anchor words, main first. */
export const retiredPileWords = (
  item: ReviewPileItemView,
  current: PileWords | null
): RetiredWord[] =>
  pileItemWords(item).flatMap((word) => {
    const retired = retiredWord(item.kanji, word, current);
    return retired ? [retired] : [];
  });
