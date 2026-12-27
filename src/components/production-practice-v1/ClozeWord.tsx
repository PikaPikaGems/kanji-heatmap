import { Fragment } from "react";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import {
  BLANK_BOX_CN,
  blankCn,
} from "@/components/screens/FillTheKanjiScreen/blank-cn";
import type { PracticeWord } from "@/components/shared-practice";
import { KanjiPopoverWord } from "@/components/shared-practice/KanjiPopoverWord";
import { cn } from "@/lib/utils";
import { promptWords } from "./prompt-words";
import type { PracticeItem } from "./types";

/**
 * One word with the target kanji as Fill in the Kanji's "?" blank, or shown
 * once revealed. Every occurrence is blanked (馴れ馴れしい), so none gives the
 * answer away. Its other kanji open their popover.
 */
export const Cloze = ({
  word,
  kanji,
  revealed,
  blankClassName,
}: {
  word: string;
  kanji: string;
  revealed: boolean;
  /** Overrides on the blank's box, e.g. a thinner square one at small sizes. */
  blankClassName?: string;
}) => {
  const blank = revealed ? (
    <span className="mx-[0.2em]">{kanji}</span>
  ) : (
    <span
      className={cn(BLANK_BOX_CN, blankCn.empty, blankClassName)}
      aria-label="missing kanji"
    >
      <span className="text-[0.55em] font-extrabold">?</span>
    </span>
  );

  return (
    <span className="inline-flex items-center justify-center whitespace-nowrap">
      {word.split(kanji).map((rest, i) => (
        <Fragment key={i}>
          {i > 0 && blank}
          <KanjiPopoverWord word={rest} />
        </Fragment>
      ))}
    </span>
  );
};

/** The word's reading badges (tap for romaji), a size smaller than elsewhere. */
const ReadingBadges = ({ word }: { word: PracticeWord }) => (
  <span className="flex flex-wrap items-center justify-center">
    {/* A review-pile word that is no longer an anchor word may have none. */}
    {word.reading
      .split("・")
      .filter((reading) => reading !== "")
      .map((reading) => (
        <RomajiBadge
          key={reading}
          kana={reading}
          className="m-0.5 px-2.5 py-0.5 sm:py-1 text-base sm:text-lg"
        />
      ))}
  </span>
);

/** Fill in the Kanji's prompt size, a step smaller for long word pairs. */
const sizeCn = (length: number) =>
  length > 6 ? "text-2xl sm:text-4xl" : "text-3xl sm:text-5xl";

/**
 * The card's words with the target kanji blanked, each in its own dashed
 * card with its reading badges under it. Kanji without a secondary word
 * show the main word alone. The speak buttons are in "View hints".
 */
export const ClozeWords = ({
  item,
  revealed = false,
}: {
  item: PracticeItem;
  /** When true, show the real kanji instead of the "?" blanks. */
  revealed?: boolean;
}) => {
  const words = promptWords(item);
  const length = words.reduce((sum, { word }) => sum + word.length, 0);
  const fontStyle =
    item.fontIndex === null
      ? undefined
      : {
          fontFamily: `var(--jap-font-${item.fontIndex}), "Noto Sans JP", system-ui`,
        };

  return (
    <div
      lang="ja"
      className="flex flex-wrap items-stretch justify-center max-w-full gap-3"
    >
      {words.map((word) => (
        <div
          key={word.word}
          className="flex flex-col items-center justify-between min-w-0 gap-2 px-4 py-4 border border-dashed rounded-2xl border-foreground/15"
        >
          <p
            className={cn(
              "leading-tight",
              sizeCn(length),
              item.fontIndex === null && "kanji-font"
            )}
            style={fontStyle}
          >
            <Cloze word={word.word} kanji={item.kanji} revealed={revealed} />
          </p>
          <ReadingBadges word={word} />
        </div>
      ))}
    </div>
  );
};
