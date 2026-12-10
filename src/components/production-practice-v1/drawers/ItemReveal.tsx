import { KanjiPopover } from "@/components/shared-practice/KanjiPopover";
import { PracticeWordPopover } from "@/components/shared-practice/PracticeWordPopover";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import type { PracticeItem } from "../types";

/**
 * The answer kanji, a size up from the words, with Fill in the Kanji's muted
 * dashed underline; opens the kanji popover.
 */
const AnswerKanji = ({ kanji }: { kanji: string }) => {
  const info = useGetKanjiInfoFn()?.(kanji);
  if (!info) {
    return (
      <span lang="ja" className="px-1 text-3xl kanji-font">
        {kanji}
      </span>
    );
  }
  return (
    <KanjiPopover
      kanji={kanji}
      info={info}
      className="px-1 text-3xl underline kanji-font underline-offset-8 decoration-dashed decoration-foreground/10 hover:decoration-foreground hover:decoration-solid"
    />
  );
};

/**
 * The answer: the kanji, "·", then the card's words, "高 · 高い 最高" (or
 * the main word alone). The kanji opens the kanji popover, each word its
 * own popover. Shared across feedback drawers.
 */
export const ItemReveal = ({ item }: { item: PracticeItem }) => {
  const words = item.secondary ? [item, item.secondary] : [item];
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 text-xl text-foreground">
      <AnswerKanji kanji={item.kanji} />
      <span aria-hidden className="text-muted-foreground">
        ·
      </span>
      {words.map((word) => (
        <PracticeWordPopover
          key={word.word}
          word={word}
          fallbackGloss={item.keyword}
        />
      ))}
    </div>
  );
};
