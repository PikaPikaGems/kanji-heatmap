import type {
  HoverItemReturnData,
  KanjiWordDetails,
} from "@/lib/kanji/kanji-info-types";
import type { PracticeWord } from "./types";

const sampleWordReading = (details: KanjiWordDetails) =>
  details.wordPartDetails.map(([part, kana]) => kana ?? part).join("");

/** A kanji's featured sample words (the kanji card's two), as practice words. */
export const samplePracticeWords = (
  info: HoverItemReturnData | null
): PracticeWord[] =>
  [info?.mainVocab?.first, info?.mainVocab?.second].flatMap((details) =>
    details
      ? [
          {
            word: details.word,
            reading: sampleWordReading(details),
            englishGloss: details.meaning,
          },
        ]
      : []
  );
