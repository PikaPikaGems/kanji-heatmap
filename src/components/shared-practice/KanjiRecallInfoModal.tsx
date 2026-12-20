import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";
import { Accordion } from "@/components/ui/accordion";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";
import { General } from "@/components/sections/KanjiDetails/General";
import { ComponentBreakdown } from "@/components/sections/KanjiDetails/StructureInfo";
import { PartsGraph } from "@/components/sections/KanjiDetails/PartsGraph";
import { PopoverActionsContext } from "@/components/dependent/routing/popover-actions-context";
import { useSimilarKanjiList } from "@/components/sections/KanjiDetails/use-similar-kanji-list";
import { SimilarKanjiTiles } from "./SimilarKanjiTiles";
import { FrequencyInfo } from "@/components/sections/KanjiDetails/FrequencyInfo";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import { PracticeWordPopover } from "./PracticeWordPopover";
import type { PracticeWord } from "./types";
import { useKanjiAnchorWords } from "@/providers/kanji-representative-word-hooks";
import { ErrorBoundary } from "@/components/error";
import { lazy, Suspense } from "react";
import { StrokeAnimationLoadingScreen } from "@/components/sections/KanjiDetails/StrokeAnimationLoadingScreen";
import { TextbookVocabulary } from "@/components/sections/KanjiDetails/TextbookVocabulary";
import { SampleVocabulary } from "@/components/sections/KanjiDetails/SampleVocabulary";
import { ReadingUsefulness } from "@/components/sections/KanjiDetails/ReadingFrequencyCategory";
import { RepresentativeStudyWord } from "@/components/sections/KanjiDetails/RepresentativeStudyWord";
import { StudyNotes } from "@/components/sections/KanjiDetails/StudyNotesAccordion";
import { KanjiMastery } from "@/components/sections/KanjiDetails/YourProgressAccordion";
import {
  masteryTitle,
  studyNotesTitle,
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
 * Breakdown, Visually Similar Kanji (when it has any), Component Breakdown,
 * Anchor Words, Textbook Vocabulary, Sample Words, Reading Usefulness,
 * Memory Notes and Mastery (when the account UI shows) and Frequency Ranks.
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
const BREAKDOWN = "Component Breakdown (External)";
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
      <Accordion
        type="multiple"
        defaultValue={[GENERAL]}
        className="text-left animate-fade-in-fast"
      >
        <SubsectionAccordionItem title={GENERAL}>
          <div className="-mt-4">
            <General
              kanji={kanji}
              showActions={false}
              examples={<ExampleWords kanji={kanji} info={info} />}
            />
          </div>
        </SubsectionAccordionItem>
        <SubsectionAccordionItem title={STROKE_ORDER}>
          <ErrorBoundary details="StrokeAnimation in KanjiRecallInfoModal">
            <Suspense fallback={<StrokeAnimationLoadingScreen />}>
              <StrokeAnimation key={kanji} kanji={kanji} />
            </Suspense>
          </ErrorBoundary>
        </SubsectionAccordionItem>
        <SubsectionAccordionItem title={PARTS_GRAPH}>
          {/* Keyed: another kanji starts with a fresh view. */}
          <PartsGraph key={kanji} kanji={kanji} />
        </SubsectionAccordionItem>
        {similars.length > 0 && (
          <SubsectionAccordionItem title={SIMILAR}>
            <SimilarKanjiTiles key={kanji} similars={similars} />
          </SubsectionAccordionItem>
        )}
        <SubsectionAccordionItem title={BREAKDOWN}>
          <ComponentBreakdown kanji={kanji} />
        </SubsectionAccordionItem>
        <SubsectionAccordionItem title={anchorWordsTitle}>
          <RepresentativeStudyWord kanji={kanji} />
        </SubsectionAccordionItem>
        <SubsectionAccordionItem
          title={`Textbook Vocabulary Containing ${kanji}`}
        >
          <ErrorBoundary details="TextbookVocabulary in KanjiRecallInfoModal">
            <TextbookVocabulary kanji={kanji} />
          </ErrorBoundary>
        </SubsectionAccordionItem>
        <SubsectionAccordionItem title={`Sample Words Starting with ${kanji}`}>
          <ErrorBoundary details="SampleVocabulary in KanjiRecallInfoModal">
            <SampleVocabulary kanji={kanji} />
          </ErrorBoundary>
        </SubsectionAccordionItem>
        <SubsectionAccordionItem title={READING_USEFULNESS}>
          <ReadingUsefulness kanji={kanji} />
        </SubsectionAccordionItem>
        {showAccount && (
          <SubsectionAccordionItem title={studyNotesTitle(kanji)}>
            <StudyNotes kanji={kanji} />
          </SubsectionAccordionItem>
        )}
        {showAccount && (
          <SubsectionAccordionItem title={masteryTitle(kanji)}>
            <KanjiMastery kanji={kanji} />
          </SubsectionAccordionItem>
        )}
        <SubsectionAccordionItem title={FREQUENCY}>
          <FrequencyInfo kanji={kanji} freqRankInfo={info?.frequency} />
        </SubsectionAccordionItem>
      </Accordion>
    </PopoverActionsContext.Provider>
  );
};

/** "More information" from a kanji popover in a game. */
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
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <ScrollableDialogContent
      className="max-w-2xl"
      title={<KanjiKeywordTitle kanji={kanji} keyword={keyword} />}
      description={`More about ${kanji}`}
      bodyClassName="px-6"
    >
      <RecallInfo kanji={kanji} />
    </ScrollableDialogContent>
  </Dialog>
);
