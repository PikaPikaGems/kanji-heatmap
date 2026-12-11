import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { Accordion } from "@/components/ui/accordion";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";
import { General } from "@/components/sections/KanjiDetails/General";
import { ComponentBreakdown } from "@/components/sections/KanjiDetails/StructureInfo";
import { PopoverActionsContext } from "@/components/dependent/routing/popover-actions-context";
import { useSimilarKanjiList } from "@/components/sections/KanjiDetails/use-similar-kanji-list";
import { SimilarKanjiTiles } from "./SimilarKanjiTiles";
import { FrequencyInfo } from "@/components/sections/KanjiDetails/FrequencyInfo";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import { PracticeWordPopover } from "./PracticeWordPopover";
import type { PracticeWord } from "./types";
import { useKanjiAnchorWords } from "@/providers/kanji-representative-word-hooks";
import type {
  HoverItemReturnData,
  KanjiWordDetails,
} from "@/lib/kanji/kanji-info-types";

/*
 * "More information" about a kanji from inside a game, in the kanji drawer's
 * own pieces: General Information (without its actions), Selected Examples,
 * Component Breakdown, Visually Similar Kanji (when it has any) and Frequency
 * Ranks.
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
const BREAKDOWN = "Component Breakdown";
const SIMILAR = "Visually Similar Kanji";
const FREQUENCY = "Frequency Ranks";

const RecallInfo = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;
  const similars = useSimilarKanjiList(kanji);

  return (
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
      <SubsectionAccordionItem title={BREAKDOWN}>
        {/* Its part popovers say what a part is, with no actions that
            lead elsewhere in the app, so a player stays in the round. */}
        <PopoverActionsContext.Provider value={false}>
          <ComponentBreakdown kanji={kanji} />
        </PopoverActionsContext.Provider>
      </SubsectionAccordionItem>
      {similars.length > 0 && (
        <SubsectionAccordionItem title={SIMILAR}>
          <SimilarKanjiTiles key={kanji} similars={similars} />
        </SubsectionAccordionItem>
      )}
      <SubsectionAccordionItem title={FREQUENCY}>
        <FrequencyInfo kanji={kanji} freqRankInfo={info?.frequency} />
      </SubsectionAccordionItem>
    </Accordion>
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
      title={
        <span className="flex items-baseline gap-3">
          <span className="text-3xl kanji-font" lang="ja">
            {kanji}
          </span>
          <span className="text-base font-bold">{keyword}</span>
        </span>
      }
      description={`More about ${kanji}`}
      bodyClassName="px-6"
    >
      <RecallInfo kanji={kanji} />
    </ScrollableDialogContent>
  </Dialog>
);
