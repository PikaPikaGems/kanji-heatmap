import type { ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { WordFrequencyTags } from "@/components/sections/KanjiDetails/WordFrequencyTags";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import { useKanjiAnchorWords } from "@/providers/kanji-representative-word-hooks";
import type {
  HoverItemReturnData,
  KanjiWordDetails,
} from "@/lib/kanji/kanji-info-types";
import { cnSectionHeading } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { ComponentBreakdown } from "@/components/sections/KanjiDetails/StructureInfo";

/*
 * A quiet look at a kanji from inside a game: its sample words, anchor words
 * and component breakdown, to nudge recall. The words link nowhere (no word
 * popovers, no dictionary links); the breakdown is the kanji drawer's own
 * table, so its parts link like they do there.
 */

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-2">
    <h3
      className={cn(cnSectionHeading, "pb-1 text-left border-b border-dashed")}
    >
      {title}
    </h3>
    {children}
  </section>
);

/** A word, its reading and gloss, then its tier and tags. Not clickable. */
const WordRow = ({
  word,
  reading,
  gloss,
}: {
  word: string;
  reading: string;
  gloss: string;
}) => (
  <div className="flex flex-col gap-1 px-3 py-2 text-left border border-dotted rounded-xl">
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-2xl kanji-font" lang="ja">
        {word}
      </span>
      <span className="text-sm kanji-font text-muted-foreground" lang="ja">
        {reading}
      </span>
    </div>
    {gloss && <p className="text-sm font-bold">{gloss}</p>}
    <WordFrequencyTags word={word} maxVisible={3} className="-mx-1" />
  </div>
);

const sampleWordReading = (details: KanjiWordDetails) =>
  details.wordPartDetails.map(([part, kana]) => kana ?? part).join("");

const SampleWords = ({ info }: { info: HoverItemReturnData }) => {
  const words = [info.mainVocab?.first, info.mainVocab?.second].filter(
    (w): w is KanjiWordDetails => w != null
  );
  if (words.length === 0) return null;

  return (
    <Section title="Sample Words">
      {words.map((w) => (
        <WordRow
          key={w.word}
          word={w.word}
          reading={sampleWordReading(w)}
          gloss={w.meaning}
        />
      ))}
    </Section>
  );
};

const AnchorWords = ({ kanji }: { kanji: string }) => {
  const anchors = useKanjiAnchorWords(kanji);
  if (anchors == null) return null;

  const words = [anchors.main, anchors.secondary].filter((w) => w != null);
  return (
    <Section title={words.length > 1 ? "Anchor Words" : "Anchor Word"}>
      {words.map((w) => (
        <WordRow
          key={w.word}
          word={w.word}
          reading={w.readings.join("・")}
          gloss={w.englishGloss}
        />
      ))}
    </Section>
  );
};

/** The same five-source table as the kanji drawer's Character Structure. */
const ComponentBreakdownSection = ({ kanji }: { kanji: string }) => (
  <Section title="Component Breakdown">
    <ComponentBreakdown kanji={kanji} />
  </Section>
);

const RecallInfo = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;

  return (
    <div className="flex flex-col gap-6 pb-4 animate-fade-in-fast">
      {info && <SampleWords info={info} />}
      <AnchorWords kanji={kanji} />
      <ComponentBreakdownSection kanji={kanji} />
    </div>
  );
};

/**
 * "More information" from a kanji popover in a game: sample words, anchor
 * words and character structure, with no links out of the game.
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
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    {/* Wide enough for the five-source breakdown table. */}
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
      description={`Sample words, anchor words and parts of ${kanji}`}
      headerClassName="pt-4"
      titleClassName="flex items-center text-left"
    >
      {open && <RecallInfo key={kanji} kanji={kanji} />}
    </ScrollableDialogContent>
  </Dialog>
);
