import { ArrowLeft } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";
import { PartsList } from "@/components/common/KanjiBreakdown";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { General } from "@/components/sections/KanjiDetails/General";
import { PartsGraph } from "@/components/sections/KanjiDetails/PartsGraph";
import {
  PopoverActionsContext,
  ShowAnchorDetailsContext,
  type ShowKanji,
  ShowKanjiContext,
} from "@/components/dependent/routing/popover-actions-context";
import { useSimilarKanjiList } from "@/components/sections/KanjiDetails/use-similar-kanji-list";
import { SimilarKanjiTiles } from "./SimilarKanjiTiles";
import { FrequencyInfo } from "@/components/sections/KanjiDetails/FrequencyInfo";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import { PracticeWordPopover } from "./PracticeWordPopover";
import type { PracticeWord } from "./types";
import { useAnchorWordsForDetails } from "@/providers/kanji-representative-word-hooks";
import { ErrorBoundary } from "@/components/error";
import { toBreakdownPieces } from "@/lib/kanji/kanji-breakdown";
import { lazy, Suspense, useState } from "react";
import { StrokeAnimationLoadingScreen } from "@/components/sections/KanjiDetails/StrokeAnimationLoadingScreen";
import { TextbookVocabulary } from "@/components/sections/KanjiDetails/TextbookVocabulary";
import { OtherWordsVocabulary } from "@/components/sections/KanjiDetails/OtherWordsVocabulary";
import { ReadingUsefulness } from "@/components/sections/KanjiDetails/ReadingFrequencyCategory";
import { AnchorWordDetailsModal } from "@/components/sections/KanjiDetails/AnchorWordsModal";
import { RepresentativeStudyWord } from "@/components/sections/KanjiDetails/RepresentativeStudyWord";
import { KanjiEssayAccordion } from "@/components/sections/KanjiDetails/KanjiEssayAccordion";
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
 * own pieces and order: General Information (without its actions, with its
 * Glyphs and Selected Examples), Stroke Order · Writing Practice, Kanji Parts
 * Breakdown, Visually Similar Kanji (when it has any), Anchor Words,
 * Textbook Vocabulary, Other Words, Reading Usefulness, AI Kanji Essay (when
 * AI is set up), Memory Notes and Mastery (when the account UI shows) and
 * Frequency Ranks. The drawer's Component Breakdown (External) is left out.
 * Nothing in it leads out of the game: PopoverActionsContext is off.
 */

/** Most words the Examples row shows. */
const MAX_EXAMPLES = 4;

const sampleWordReading = (details: KanjiWordDetails) =>
  details.reading ??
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
  // Has the second anchor word from the start, so it doesn't push the words
  // after it along when its details load.
  const anchorWords = useAnchorWordsForDetails(kanji);
  const anchors = anchorWords === "no-index" ? null : anchorWords;
  const words: PracticeWord[] = [];
  const add = (word: PracticeWord) => {
    if (!words.some((w) => w.word === word.word)) words.push(word);
  };
  for (const a of [anchors?.main, anchors?.secondary]) {
    if (a) {
      add({
        word: a.word,
        reading: a.readings.join("・"),
        englishGloss: a.englishGloss,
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
        <PracticeWordPopover key={w.word} word={w} />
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
  const pieces = info ? toBreakdownPieces(kanji, info) : [];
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
            glyphs={
              pieces.length > 0 ? (
                <PartsList pieces={pieces} copyable={false} />
              ) : undefined
            }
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
        <KanjiEssayAccordion kanji={kanji} />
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

type AnchorDetails = { kanji: string; word: string };

type InfoView = {
  open: boolean;
  /**
   * The kanji shown since opening, the current one last, each with the anchor
   * words modal it was tapped in, if any.
   */
  trail: { kanji: string; keyword: string; tappedIn?: AnchorDetails }[];
  /** Counts the swaps: a new key, so each kanji starts fresh. */
  visit: number;
  /** The anchor words modal on top. Kept once closed, so it can fade out. */
  anchorDetails: (AnchorDetails & { open: boolean }) | null;
};

/** Back to what was shown before this kanji, in the modal's title row. */
const BackButton = ({
  to,
  onClick,
}: {
  /** "水" or "水's anchor words", for the button's name. */
  to: string;
  onClick: () => void;
}) => (
  <Button
    variant="outline"
    size="iconXl"
    className="shrink-0 animate-fade-in-fast"
    aria-label={`Back to ${to}`}
    title={`Back to ${to}`}
    onClick={onClick}
  >
    <ArrowLeft />
  </Button>
);

/**
 * "More information" from a kanji popover in a game. A kanji tapped inside
 * takes over the modal, from the top, and a back button leads to the one
 * before it, or to the anchor words it was tapped in; opening the modal again
 * starts back at `kanji`.
 */
export const KanjiRecallInfoModal = ({
  open,
  onOpenChange,
  kanji,
  keyword,
  openedFrom,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kanji: string;
  keyword: string;
  /** The anchor words modal this one replaced, to go back to. */
  openedFrom?: { kanji: string; onBack: () => void };
}) => {
  const start: InfoView = {
    open,
    trail: [{ kanji, keyword }],
    visit: 0,
    anchorDetails: null,
  };
  const [view, setView] = useState(start);
  // Reset while rendering, on opening rather than closing: the modal keeps
  // its kanji while it animates out.
  if (view.open !== open) {
    setView(open ? start : { ...view, open });
  }
  const { trail, anchorDetails } = view;
  const current = trail[trail.length - 1];
  const previous = trail.at(-2);
  const goTo = (
    nextTrail: InfoView["trail"],
    nextAnchorDetails: InfoView["anchorDetails"]
  ) =>
    setView({
      open,
      trail: nextTrail,
      visit: view.visit + 1,
      anchorDetails: nextAnchorDetails,
    });
  const showKanji: ShowKanji = (nextKanji, nextKeyword) => {
    const next = { kanji: nextKanji, keyword: nextKeyword };
    if (anchorDetails?.open) {
      const { kanji: anchorKanji, word } = anchorDetails;
      goTo([...trail, { ...next, tappedIn: { kanji: anchorKanji, word } }], {
        ...anchorDetails,
        open: false,
      });
      return;
    }
    // The kanji already shown just starts over: nothing to go back to.
    goTo(nextKanji === current.kanji ? trail : [...trail, next], anchorDetails);
  };
  const goBack = () =>
    goTo(
      trail.slice(0, -1),
      current.tappedIn ? { ...current.tappedIn, open: true } : anchorDetails
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ScrollableDialogContent
        size="wide"
        fillsPhone
        titleStart={
          previous ? (
            <BackButton
              to={
                current.tappedIn
                  ? `${current.tappedIn.kanji}'s anchor words`
                  : previous.kanji
              }
              onClick={goBack}
            />
          ) : (
            openedFrom && (
              <BackButton
                to={`${openedFrom.kanji}'s anchor words`}
                onClick={openedFrom.onBack}
              />
            )
          )
        }
        title={
          <KanjiKeywordTitle kanji={current.kanji} keyword={current.keyword} />
        }
        description={`More about ${current.kanji}`}
        scrollBody={false}
      >
        {/* Its own scroller, so a swapped-in kanji starts at the top. */}
        <div
          key={view.visit}
          className="flex-1 min-h-0 px-3 pb-4 overflow-y-auto sm:px-6 sm:pb-6"
        >
          <ShowKanjiContext.Provider value={showKanji}>
            <ShowAnchorDetailsContext.Provider
              value={(anchorKanji, word) =>
                setView((now) => ({
                  ...now,
                  anchorDetails: { open: true, kanji: anchorKanji, word },
                }))
              }
            >
              <RecallInfo kanji={current.kanji} />
            </ShowAnchorDetailsContext.Provider>
          </ShowKanjiContext.Provider>
        </div>
        {anchorDetails && (
          <PopoverActionsContext.Provider value={false}>
            <ShowKanjiContext.Provider value={showKanji}>
              <AnchorWordDetailsModal
                kanji={anchorDetails.kanji}
                word={anchorDetails.word}
                open={anchorDetails.open}
                onOpenChange={(next) =>
                  setView((now) => ({
                    ...now,
                    anchorDetails: { ...anchorDetails, open: next },
                  }))
                }
              />
            </ShowKanjiContext.Provider>
          </PopoverActionsContext.Provider>
        )}
      </ScrollableDialogContent>
    </Dialog>
  );
};
