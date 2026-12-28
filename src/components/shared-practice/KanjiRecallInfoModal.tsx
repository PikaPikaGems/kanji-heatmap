import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { General } from "@/components/sections/KanjiDetails/General";
import { PartsGraph } from "@/components/sections/KanjiDetails/PartsGraph";
import {
  PopoverActionsContext,
  ShowKanjiContext,
} from "@/components/dependent/routing/popover-actions-context";
import { useSimilarKanjiList } from "@/components/sections/KanjiDetails/use-similar-kanji-list";
import { SimilarKanjiTiles } from "./SimilarKanjiTiles";
import { FrequencyInfo } from "@/components/sections/KanjiDetails/FrequencyInfo";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import { PracticeWordPopover } from "./PracticeWordPopover";
import type { PracticeWord } from "./types";
import { useKanjiAnchorWords } from "@/providers/kanji-representative-word-hooks";
import { ErrorBoundary } from "@/components/error";
import { lazy, Suspense, useState } from "react";
import { StrokeAnimationLoadingScreen } from "@/components/sections/KanjiDetails/StrokeAnimationLoadingScreen";
import { TextbookVocabulary } from "@/components/sections/KanjiDetails/TextbookVocabulary";
import { OtherWordsVocabulary } from "@/components/sections/KanjiDetails/OtherWordsVocabulary";
import { ReadingUsefulness } from "@/components/sections/KanjiDetails/ReadingFrequencyCategory";
import { RepresentativeStudyWord } from "@/components/sections/KanjiDetails/RepresentativeStudyWord";
import { StudyNotes } from "@/components/sections/KanjiDetails/StudyNotesAccordion";
import { KanjiMastery } from "@/components/sections/KanjiDetails/YourProgressAccordion";
import {
  masteryTitle,
  studyNotesTitle,
  otherWordsTitle,
  textbookVocabularyTitle,
  useAnchorWordsTitle,
} from "@/components/sections/KanjiDetails/section-titles";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import type {
  HoverItemReturnData,
  KanjiWordDetails,
} from "@/lib/kanji/kanji-info-types";

const StrokeAnimation = lazy(
  () => import("@/components/sections/KanjiDetails/StrokeAnimation")
);

/*
 * "More information" about a kanji from inside a game, in the kanji drawer's
 * own pieces and order: General Information (without its actions, with
 * Selected Examples), Stroke Order · Writing Practice, Kanji Parts
 * Breakdown, Visually Similar Kanji (when it has any), Anchor Words,
 * Textbook Vocabulary, Other Words, Reading Usefulness, Memory Notes and
 * Mastery (when the account UI shows) and Frequency Ranks. The drawer's
 * Component Breakdown (External) is left out.
 * Nothing in it leads out of the game: PopoverActionsContext is off.
 */

/** Most words the Examples row shows. */
const MAX_EXAMPLES = 4;

const sampleWordReading = (details: KanjiWordDetails) =>
  details.wordPartDetails.map(([part, kana]) => kana ?? part).join("");

/**
 * General Information's Examples row: up to four words as dashed pills,
 * each opening its word popover, the anchor words first, then the sample
 * words they don't already cover.
 */
const ExampleWords = ({
  kanji,
  info,
}: {
  kanji: string;
  info: HoverItemReturnData | null;
}) => {
  const anchors = useKanjiAnchorWords(kanji);
  // `anchor`: ⚓⚓ for the main anchor word, ⚓ for the secondary one.
  const words: (PracticeWord & { anchor?: string })[] = [];
  const add = (word: PracticeWord & { anchor?: string }) => {
    if (!words.some((w) => w.word === word.word)) words.push(word);
  };
  const anchorWords = [
    { a: anchors?.main, anchor: "⚓⚓" },
    { a: anchors?.secondary, anchor: "⚓" },
  ];
  for (const { a, anchor } of anchorWords) {
    if (a) {
      add({
        word: a.word,
        reading: a.readings.join("・"),
        englishGloss: a.englishGloss,
        anchor,
      });
    }
  }
  for (const w of [info?.mainVocab?.first, info?.mainVocab?.second]) {
    if (w) {
      add({
        word: w.word,
        reading: sampleWordReading(w),
        englishGloss: w.meaning,
      });
    }
  }
  if (words.length === 0) return <span>-</span>;
  return (
    <div className="flex flex-wrap gap-2 text-4xl">
      {words.slice(0, MAX_EXAMPLES).map((w) => (
        <PracticeWordPopover key={w.word} word={w} readingPrefix={w.anchor} />
      ))}
    </div>
  );
};

const GENERAL = "General Information";
const STROKE_ORDER = "Stroke Order · Writing Practice";
const READING_USEFULNESS = "Reading Usefulness";
const PARTS_GRAPH = "Kanji Parts Breakdown";
const SIMILAR = "Visually Similar Kanji";
const FREQUENCY = "Frequency Ranks";

const RecallInfo = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;
  const similars = useSimilarKanjiList(kanji);
  const anchorWordsTitle = useAnchorWordsTitle(kanji);
  const showAccount = !isAccountUiHidden(useAccountStatus());

  return (
    // Its popovers say what a part or word is, with no actions or links
    // that lead elsewhere in the app, so a player stays in the round.
    <PopoverActionsContext.Provider value={false}>
      <div className="text-left animate-fade-in-fast">
        <SimpleAccordion trigger={GENERAL} defaultOpen>
          <General
            kanji={kanji}
            showActions={false}
            examples={<ExampleWords kanji={kanji} info={info} />}
          />
        </SimpleAccordion>
        <SimpleAccordion trigger={STROKE_ORDER}>
          <ErrorBoundary details="StrokeAnimation in KanjiRecallInfoModal">
            <Suspense fallback={<StrokeAnimationLoadingScreen />}>
              <StrokeAnimation key={kanji} kanji={kanji} />
            </Suspense>
          </ErrorBoundary>
        </SimpleAccordion>
        <SimpleAccordion trigger={PARTS_GRAPH}>
          {/* Keyed: another kanji starts with a fresh view. */}
          <PartsGraph key={kanji} kanji={kanji} />
        </SimpleAccordion>
        {similars.length > 0 && (
          <SimpleAccordion trigger={SIMILAR}>
            <SimilarKanjiTiles key={kanji} similars={similars} />
          </SimpleAccordion>
        )}
        <SimpleAccordion trigger={anchorWordsTitle}>
          <RepresentativeStudyWord kanji={kanji} />
        </SimpleAccordion>
        <SimpleAccordion trigger={textbookVocabularyTitle(kanji)}>
          <ErrorBoundary details="TextbookVocabulary in KanjiRecallInfoModal">
            <TextbookVocabulary kanji={kanji} />
          </ErrorBoundary>
        </SimpleAccordion>
        <SimpleAccordion trigger={otherWordsTitle(kanji)}>
          <ErrorBoundary details="OtherWordsVocabulary in KanjiRecallInfoModal">
            <OtherWordsVocabulary kanji={kanji} />
          </ErrorBoundary>
        </SimpleAccordion>
        <SimpleAccordion trigger={READING_USEFULNESS}>
          <ReadingUsefulness kanji={kanji} />
        </SimpleAccordion>
        {showAccount && (
          <SimpleAccordion trigger={studyNotesTitle(kanji)}>
            <StudyNotes kanji={kanji} />
          </SimpleAccordion>
        )}
        {showAccount && (
          <SimpleAccordion trigger={masteryTitle(kanji)}>
            <KanjiMastery kanji={kanji} />
          </SimpleAccordion>
        )}
        <SimpleAccordion trigger={FREQUENCY}>
          <FrequencyInfo kanji={kanji} freqRankInfo={info?.frequency} />
        </SimpleAccordion>
      </div>
    </PopoverActionsContext.Provider>
  );
};

/**
 * "More information" from a kanji popover in a game. A kanji tapped in one of
 * its word popovers takes over the modal, from the top; opening the modal
 * again starts back at `kanji`.
 */
export const KanjiRecallInfoModal = ({
  open,
  onOpenChange,
  kanji,
  keyword,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kanji: string;
  keyword: string;
}) => {
  // `visit` counts the swaps: a new key, so each kanji starts fresh.
  const [view, setView] = useState({ open, kanji, keyword, visit: 0 });
  // Reset while rendering, on opening rather than closing: the modal keeps
  // its kanji while it animates out.
  if (view.open !== open) {
    setView(open ? { open, kanji, keyword, visit: 0 } : { ...view, open });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ScrollableDialogContent
        size="wide"
        title={<KanjiKeywordTitle kanji={view.kanji} keyword={view.keyword} />}
        description={`More about ${view.kanji}`}
        scrollBody={false}
      >
        {/* Its own scroller, so a swapped-in kanji starts at the top. */}
        <div
          key={view.visit}
          className="flex-1 min-h-0 px-6 pb-6 overflow-y-auto"
        >
          <ShowKanjiContext.Provider
            value={(nextKanji, nextKeyword) =>
              setView({
                open,
                kanji: nextKanji,
                keyword: nextKeyword,
                visit: view.visit + 1,
              })
            }
          >
            <RecallInfo kanji={view.kanji} />
          </ShowKanjiContext.Provider>
        </div>
      </ScrollableDialogContent>
    </Dialog>
  );
};
