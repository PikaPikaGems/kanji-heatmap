import type { HoverItemReturnData } from "./kanji-info-types";

export type BreakdownPiece = {
  part: string;
  keyword: string;
  sound?: string;
  /** How many times the kanji has the part (林: 木 ×2). */
  copies: number;
};

/**
 * Each part once, where it is first written, with how many times the kanji
 * has it: KH parts list a part once per copy (器: 口 口 大 口 口 is 口 ×4,
 * 大).
 */
export const groupCopies = <T extends { part: string }>(
  parts: T[]
): (T & { copies: number })[] =>
  parts
    .filter((item, i) => parts.findIndex((x) => x.part === item.part) === i)
    .map((item) => ({
      ...item,
      copies: parts.filter((x) => x.part === item.part).length,
    }));

/**
 * The kanji's parts in writing order, the sound part with its reading. It is
 * added last only when it isn't one of them (喩: 兪).
 */
export const toBreakdownPieces = (
  kanji: string,
  info: HoverItemReturnData
): BreakdownPiece[] => {
  // A kanji can be its own sound part (付 in 符, 府…): not a part of itself.
  const phonetic =
    info.phonetic?.phonetic === kanji ? undefined : info.phonetic;
  const parts = groupCopies(info.parts.filter(({ part }) => part !== kanji));
  const soundPiece = (copies: number): BreakdownPiece[] =>
    phonetic
      ? [
          {
            part: phonetic.phonetic,
            keyword: phonetic.keyword,
            sound: phonetic.sound.join("・"),
            copies,
          },
        ]
      : [];
  const pieces = parts.flatMap(({ part, keyword, copies }) =>
    part === phonetic?.phonetic
      ? soundPiece(copies)
      : [{ part, keyword, copies }]
  );
  const isPart = parts.some(({ part }) => part === phonetic?.phonetic);
  return isPart ? pieces : [...pieces, ...soundPiece(1)];
};
