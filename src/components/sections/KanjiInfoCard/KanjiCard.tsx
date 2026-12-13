import {
  HoverItemReturnData,
  KanjiWordDetails,
} from "@/lib/kanji/kanji-info-types";
import {
  useIsKanjiWorkerReady,
  useKanjiInfo,
} from "@/kanji-worker/kanji-worker-hooks";

import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { FrequencyBadges } from "@/components/common/freq/FrequencyBadges";

import { KanjiCardLayout } from "./CardLayout";
import { WordCard } from "./WordCard";
import { CardLoadingScreen } from "@/components/common/CardLoadingScreen";
import { KanjiPartsBreakdown } from "../KanjiDetails/KanjiPartsBreakdown";
import { GlyphGraphButton } from "@/components/common/GlyphGraphModal";
import { useKanjiAnchorWords } from "@/providers/kanji-representative-word-hooks";
import type { AnchorWord } from "@/lib/kanji/anchor-words";
import { HintChip } from "@/components/common/HintChip";
import { useSpeakWithStatus } from "@/hooks/use-jp-speak";
import { ExampleWordPopover } from "@/components/common/ExampleWordPopover";
import { WordFrequencyTags } from "@/components/sections/KanjiDetails/WordFrequencyTags";
import { cn } from "@/lib/utils";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useFlashHint } from "@/hooks/use-flash-hint";

/** The card's big kanji; a double click (or double tap) copies it. */
const CopyableBigKanji = ({ kanji }: { kanji: string }) => {
  const { copy } = useCopyToClipboard();
  const hint = useFlashHint();

  return (
    <span className="relative inline-block">
      <span
        className="inline-block px-3 -mx-3 text-[140px] leading-none kanji-font select-none cursor-copy rounded-[2.5rem] transition-colors duration-200 hover:bg-foreground/10"
        title="Double-click to copy"
        onDoubleClick={(e) => {
          void copy(kanji, e);
          hint.show(`Copied ${kanji}`);
        }}
      >
        {kanji}
      </span>
      {hint.hint && (
        <HintChip
          key={hint.hint.key}
          className="-translate-x-1/2 left-1/2 -bottom-2"
          onDone={hint.done}
        >
          {hint.hint.text}
        </HintChip>
      )}
    </span>
  );
};

const transformKanjiWordDetails = (
  kanji: string,
  wordDetails?: KanjiWordDetails
) => {
  if (wordDetails == null) {
    return null;
  }

  const spacedKana = wordDetails.wordPartDetails
    .map((item) => {
      return item[1] ?? item[0];
    })
    .join(" ");

  const highlightIndex =
    wordDetails.wordPartDetails.findIndex((item) => {
      return item[0] === kanji;
    }) ?? -1;

  const result = {
    word: wordDetails.word,
    definition: wordDetails.meaning,
    spacedKana,
    highlightIndex,
  };
  return result;
};

export const KanjiCardBare = ({ kanji }: { kanji: string }) => {
  return (
    <>
      <article className="w-full pt-6 pb-20 border-2 border-dotted rounded-3xl animate-fade-in">
        <div className="relative pl-2 mr-4 rounded-3xl">
          <span className="text-[220px] leading-none kanji-font">{kanji}</span>
        </div>
      </article>
    </>
  );
};

/**
 * "🌱 高い (たかい)": one anchor word, kept on one line. The word and its
 * reading (not the tier emoji) have a muted dotted underline; a click (or
 * tap) opens the word's vocab popover and says the word out loud.
 */
const AnchorWordLine = ({ word }: { word: AnchorWord }) => {
  const reading = word.readings.join("・");
  const { speak, status } = useSpeakWithStatus(word.word);
  return (
    <span className="whitespace-nowrap">
      {word.tier}{" "}
      <ExampleWordPopover
        word={word.word}
        readingOverride={reading}
        wordTranslationOverride={word.englishGloss}
        optionalSection={<WordFrequencyTags word={word.word} />}
        trigger={
          <button
            type="button"
            aria-label={`${word.word} (${reading})`}
            aria-busy={status === "preparing"}
            onClick={(e) => {
              // Runs before the popover toggles: still "closed" means opening.
              if (e.currentTarget.dataset.state !== "open") speak();
            }}
            className={cn(
              "px-0.5 rounded-md whitespace-nowrap underline decoration-dotted decoration-foreground/30 underline-offset-[7px] transition-colors",
              "hover:bg-neon-accent hover:text-black hover:decoration-black",
              "data-[state=open]:bg-neon-accent data-[state=open]:text-black data-[state=open]:decoration-black",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
          >
            {word.word} ({reading})
          </button>
        }
      />
    </span>
  );
};

/** The kanji's anchor words, "🌱 高い (たかい) · 🌱 最高 (さいこう)". */
const RepWordKanji = ({ kanji }: { kanji: string }) => {
  const anchors = useKanjiAnchorWords(kanji);
  if (anchors == null) return null;

  return (
    <div className="flex flex-wrap justify-center px-2 m-auto text-sm text-center gap-x-1.5 kanji-font">
      <AnchorWordLine word={anchors.main} />
      {anchors.secondary && (
        <>
          <span aria-hidden>·</span>
          <AnchorWordLine word={anchors.secondary} />
        </>
      )}
    </div>
  );
};

/**
 * `showJlpt` is off in the kanji drawer, whose General Information already
 * shows the JLPT level; the hover card keeps it. `showPartsGraph` adds the
 * parts graph icon after the parts: the drawer only, since the hover card
 * closes (and would take the modal with it) when the pointer leaves.
 */
export const KanjiCard = ({
  kanji,
  showJlpt = true,
  showPartsGraph = false,
}: {
  kanji: string;
  showJlpt?: boolean;
  showPartsGraph?: boolean;
}) => {
  const data = useKanjiInfo(kanji, "hover-card");
  const ready = useIsKanjiWorkerReady();

  if (data.error) {
    return <KanjiCardBare kanji={kanji} />;
  }

  if (!ready || data.status === "loading" || data.data == null) {
    return <CardLoadingScreen kanji={kanji} />;
  }

  const info = data.data as HoverItemReturnData;

  const word1Props = transformKanjiWordDetails(kanji, info.mainVocab?.first);
  const word2Props = transformKanjiWordDetails(kanji, info.mainVocab?.second);

  return (
    <KanjiCardLayout
      main={
        <div className="relative py-2 pl-2 mr-4 rounded-3xl">
          <CopyableBigKanji kanji={kanji} />
          <div className="mt-4 font-bold uppercase -translate-y-1 text-md">
            {info.keyword}
          </div>
          <RepWordKanji kanji={kanji} />
        </div>
      }
      firstWord={word1Props && <WordCard {...word1Props} />}
      secondWord={word2Props && <WordCard {...word2Props} />}
      componentBreakdown={
        <KanjiPartsBreakdown
          kanji={kanji}
          showNotAvailable={false}
          after={
            showPartsGraph && (
              <GlyphGraphButton kanji={kanji} keyword={info.keyword} />
            )
          }
        />
      }
      badges={
        <>
          {showJlpt && <JLPTBadge jlpt={info.jlpt} />}
          <FrequencyBadges frequency={info.frequency} />
        </>
      }
    />
  );
};
