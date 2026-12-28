import { shuffle } from "@/lib/utils";
import { randomFontIndex } from "@/hooks/use-change-font";
import type { AnchorWordBasics } from "@/lib/kanji/anchor-words";
import { DeckFilterSettings, PracticeItem, PracticeWord } from "./types";

/** A word as a practice card shows it. */
export const toPracticeWord = ({
  word,
  readings,
  englishGloss,
}: AnchorWordBasics): PracticeWord => ({
  word,
  reading: readings.join("・"),
  englishGloss,
});

/**
 * One card per word, in `words` order. A word that two of the included kanji
 * share (今日 for 日 and 今) is asked once, for the first of them.
 */
export const buildPracticeDeck = ({
  words,
  secondaryWords,
  includedKanji,
  bookmarkedKanji,
  getKeyword,
  settings,
}: {
  /** The word to practice, or several, per kanji. */
  words: Record<string, AnchorWordBasics | AnchorWordBasics[]>;
  /** Shown next to `words` (the writing games); omitted by reading games. */
  secondaryWords?: Record<string, AnchorWordBasics>;
  includedKanji: ReadonlySet<string>;
  /** The account's bookmarks; omitted when this build has none (filter skipped). */
  bookmarkedKanji?: ReadonlySet<string>;
  getKeyword: (kanji: string) => string;
  settings: DeckFilterSettings;
}): PracticeItem[] => {
  const items: PracticeItem[] = [];
  const dealtWords = new Set<string>();

  for (const [kanji, kanjiWords] of Object.entries(words)) {
    if (!includedKanji.has(kanji)) continue;
    if (
      settings.bookmarkedOnly &&
      bookmarkedKanji &&
      !bookmarkedKanji.has(kanji)
    ) {
      continue;
    }

    const secondary = secondaryWords?.[kanji];
    for (const word of [kanjiWords].flat()) {
      if (!word.word || word.readings.length === 0) continue;
      if (dealtWords.has(word.word)) continue;

      dealtWords.add(word.word);
      items.push({
        kanji,
        ...toPracticeWord(word),
        keyword: getKeyword(kanji) || "...",
        fontIndex: settings.randomizeFont ? randomFontIndex() : null,
        ...(secondary ? { secondary: toPracticeWord(secondary) } : {}),
      });
    }
  }

  return settings.randomizeOrder ? shuffle(items) : items;
};

/** Re-assign fonts when reshuffling with randomizeFont on. */
export const withFreshFonts = (
  items: PracticeItem[],
  randomizeFont: boolean
): PracticeItem[] => {
  if (!randomizeFont) {
    return items.map((item) => ({ ...item, fontIndex: null }));
  }
  return items.map((item) => ({
    ...item,
    fontIndex: randomFontIndex(),
  }));
};
