import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";
import { translateValue } from "@/lib/wanakana-adapter";

/**
 * Whether an onyomi is one the kanji's phonetic component gives (間 → カン
 * from 門). Those readings get a lime border (KanjiReadingBadge). Always
 * false until the hover-card data loads.
 */
export const useIsPhoneticOnyomi = (kanji: string) => {
  const hover = useKanjiInfo(kanji, "hover-card")
    .data as HoverItemReturnData | null;
  const sounds = hover?.phonetic?.sound ?? [];
  return (on: string) => sounds.includes(translateValue(on, "hiragana"));
};
