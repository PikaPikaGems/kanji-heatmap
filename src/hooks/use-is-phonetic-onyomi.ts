import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";
import { translateValue } from "@/lib/wanakana-adapter";

/**
 * Whether an onyomi is one the kanji's phonetic component gives (間 → カン
 * from 門). Those readings get a solid lime border, the lime of the sound
 * hint in the kanji drawer. Always false until the hover-card data loads.
 */
export const useIsPhoneticOnyomi = (kanji: string) => {
  const hover = useKanjiInfo(kanji, "hover-card")
    .data as HoverItemReturnData | null;
  const sounds = hover?.phonetic?.sound ?? [];
  return (on: string) => sounds.includes(translateValue(on, "hiragana"));
};

/** The lime border of a reading the phonetic component gives. */
export const cnPhoneticReading =
  "border-2 border-lime-500 dark:border-lime-400";
