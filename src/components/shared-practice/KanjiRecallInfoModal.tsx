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

/*
 * A quiet look at a kanji from inside a game: its sample words, anchor words
 * and parts, to nudge recall. On purpose nothing here links anywhere (no
 * kanji drawer, no word popovers, no dictionary links), so a player can't
 * wander off mid-round. Only the tag badges open their short explanations.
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

/** One part as a plain tile; the sound component gets the lime border. */
const PartTile = ({
  part,
  keyword,
  isPhonetic = false,
}: {
  part: string;
  keyword: string;
  isPhonetic?: boolean;
}) => (
  <div
    className={cn(
      "flex flex-col items-center min-w-20 max-w-32 gap-0.5 px-3 py-2 border-2 rounded-2xl",
      isPhonetic ? "border-lime-400" : "border-dotted"
    )}
  >
    <span className="text-3xl kanji-font" lang="ja">
      {part}
    </span>
    <span className="text-xs font-bold text-center">{keyword}</span>
  </div>
);

const CharacterStructure = ({
  kanji,
  info,
}: {
  kanji: string;
  info: HoverItemReturnData;
}) => {
  const { phonetic } = info;
  const parts = info.parts.filter(
    ({ part }) => part !== kanji && part !== phonetic?.phonetic
  );
  if (parts.length === 0 && phonetic == null) return null;

  return (
    <Section title="Character Structure">
      <div className="flex flex-wrap gap-2">
        {parts.map(({ part, keyword }) => (
          <PartTile key={part} part={part} keyword={keyword} />
        ))}
        {phonetic && (
          <PartTile
            part={phonetic.phonetic}
            keyword={phonetic.keyword}
            isPhonetic
          />
        )}
      </div>
      {phonetic && (
        <p className="text-xs text-muted-foreground">
          🔊 The lime part hints at the sound: kanji with it are often read{" "}
          <span className="kanji-font">{phonetic.sound.join("・")}</span>.
        </p>
      )}
    </Section>
  );
};

const RecallInfo = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;

  return (
    <div className="flex flex-col gap-6 pb-4 animate-fade-in-fast">
      {info && <SampleWords info={info} />}
      <AnchorWords kanji={kanji} />
      {info && <CharacterStructure kanji={kanji} info={info} />}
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
    <ScrollableDialogContent
      size="md"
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
