import { useGetAnchorIndexFn } from "@/providers/kanji-representative-word-hooks";

/*
 * Section titles the kanji drawer and the game's kanji modal share.
 */

export const studyNotesTitle = (kanji: string) =>
  `My ${kanji} Memory Notes ⭐️`;

export const masteryTitle = (kanji: string) => `My ${kanji} Mastery ⭐️`;

export const textbookVocabularyTitle = (kanji: string) =>
  `Textbook Vocabulary with ${kanji}`;

export const otherWordsTitle = (kanji: string) => `Other Words with ${kanji}`;

/** "Anchor Word: 一つ", or "Anchor Words: 学校 · 学生" with a secondary word. */
export const useAnchorWordsTitle = (kanji: string) => {
  const anchors = useGetAnchorIndexFn()?.(kanji);
  if (!anchors) return "Anchor Word";
  if (!anchors.secondary) return `Anchor Word: ${anchors.word}`;
  return `Anchor Words: ${anchors.word} · ${anchors.secondary}`;
};
