import type { HoverItemReturnData } from "./kanji-info-types";

export type BreakdownPiece = { part: string; keyword: string; sound?: string };

/** The kanji's parts, the sound part last with its reading. */
export const toBreakdownPieces = (
  kanji: string,
  info: HoverItemReturnData
): BreakdownPiece[] => {
  // A kanji can be its own sound part (付 in 符, 府…): not a part of itself.
  const phonetic =
    info.phonetic?.phonetic === kanji ? undefined : info.phonetic;
  const pieces: BreakdownPiece[] = info.parts
    .filter(({ part }) => part !== kanji && part !== phonetic?.phonetic)
    .map(({ part, keyword }) => ({ part, keyword }));
  if (phonetic) {
    pieces.push({
      part: phonetic.phonetic,
      keyword: phonetic.keyword,
      sound: phonetic.sound.join("・"),
    });
  }
  return pieces;
};
