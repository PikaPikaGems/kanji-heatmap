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
  showInfoButton,
}: {
  word: string;
  kanji: string;
  revealed: boolean;
  /** Overrides on the blank's box, e.g. a thinner square one at small sizes. */
  blankClassName?: string;
  /** Whether its kanji's popovers have their eye button (by default, yes). */
  showInfoButton?: boolean;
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
          <KanjiPopoverWord word={rest} showInfoButton={showInfoButton} />
        </Fragment>
      ))}
    </span>
  );
};

/**
 * The word's reading badges (tap for romaji) on one line, a size smaller than
 * elsewhere.
 */
const ReadingBadges = ({ word }: { word: PracticeWord }) => (
  <span className="flex items-center justify-center whitespace-nowrap">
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
 *
 * The cards stay on one row: centered when they fit, else scrolled sideways
 * from the first card. The row cancels the game's side padding to reach the
 * screen's edges, and fades out over that same padding.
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
      // A new card starts from its first word again.
      key={item.kanji}
      lang="ja"
      className="self-stretch overflow-x-auto shrink-0 -mx-4 sm:-mx-6 [-webkit-mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)]"
    >
      <div className="flex items-stretch gap-2 px-4 mx-auto w-max sm:gap-3 sm:px-6">
        {words.map((word) => (
          <div
            key={word.word}
            className="flex flex-col items-center justify-between gap-2 px-3 py-4 border sm:px-4 border-dashed rounded-2xl border-foreground/15"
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
    </div>
  );
};
