import {
  HighlightedWord,
  KanjiPopoverWord,
} from "@/components/shared-practice/KanjiPopoverWord";
import type { PracticeItem } from "./types";

/**
 * The reading games' big word, in the card's font, with the kanji it is an
 * anchor word of highlighted. Once answered, each kanji opens its popover
 * (before, its readings would give the answer away).
 */
export const PromptWord = ({
  item,
  answered,
  highlightKanji,
}: {
  item: PracticeItem;
  answered: boolean;
  highlightKanji?: string | null;
}) => (
  <div
    className={item.fontIndex === null ? "kanji-font" : ""}
    style={
      item.fontIndex === null
        ? undefined
        : {
            fontFamily: `var(--jap-font-${item.fontIndex}), "Noto Sans JP", system-ui`,
          }
    }
  >
    <p
      className={`${item.word.length > 4 ? "text-6xl" : item.word.length < 2 ? "text-8xl" : "text-7xl"} ${item.word.length > 4 ? "lg:text-8xl" : "lg:text-9xl xl:text-[10rem]"} leading-tight break-all md:text-8xl whitespace-nowrap pb-[0.15em]`}
    >
      {answered ? (
        <KanjiPopoverWord word={item.word} highlightKanji={highlightKanji} />
      ) : (
        <HighlightedWord word={item.word} highlightKanji={highlightKanji} />
      )}
    </p>
  </div>
);
