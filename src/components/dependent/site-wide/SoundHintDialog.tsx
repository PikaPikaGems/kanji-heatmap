import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { PartGlyph } from "@/components/common/PartGlyph";
import { Accordion } from "@/components/ui/accordion";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";
import { RecapTile } from "@/components/shared-practice/RecapTile";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import type { SoundPartInfo } from "@/lib/kanji/kanji-worker-types";

// Above the part's popover, like the radical details dialog.
const DIALOG_Z = "z-[70]";

const HOW_IT_WORKS = [
  {
    question: "What is it?",
    answer: "A part that hints at a kanji's onyomi.",
  },
  {
    question: "How do I use it?",
    answer:
      "See a new kanji? Find the lime part and guess its sound. It doesn't help with kunyomi.",
  },
  {
    question: "Can I trust it?",
    answer:
      "It's a good guess, not a rule. Hints are right for about 8 in 10 kanji. The sound can shift a little: 住 is じゅう, not ちゅう.",
  },
  {
    question: "How do we choose them?",
    answer:
      "A part must help at least 2 kanji, and be right for at least half of the kanji that use it.",
  },
];

/** A sound hint's kanji as tiles; each opens its kanji. */
const KanjiTiles = ({
  kanjis,
  right,
  onOpenKanji,
}: {
  kanjis: string[];
  right: boolean;
  onOpenKanji: () => void;
}) => {
  const getKanjiInfo = useGetKanjiInfoFn();
  return (
    <div className="flex flex-wrap gap-2 text-center">
      {kanjis.map((kanji) => (
        <div key={kanji} onClick={onOpenKanji}>
          <RecapTile
            kanji={kanji}
            keyword={getKanjiInfo?.(kanji)?.keyword ?? "..."}
            correct={right}
          />
        </div>
      ))}
    </div>
  );
};

/**
 * Which kanji a sound hint is right for, and how sound hints work. Opened
 * from the hint in a part's popover. The kanji start open: they are what the
 * hint's "Right for 4 of 5 kanji" was tapped for.
 */
export const SoundHintDialogContent = ({
  part,
  sounds,
  info,
  onOpenKanji,
}: {
  part: string;
  sounds: string[];
  info: SoundPartInfo;
  onOpenKanji: () => void;
}) => {
  const total = info.right.length + info.wrong.length;
  const rightTitle = `✅ Right for ${info.right.length} of ${total} kanji`;
  const wrongTitle = `❌ Not right for ${info.wrong.length} of ${total} kanji`;
  return (
    <ScrollableDialogContent
      size="md"
      className={DIALOG_Z}
      overlayClassName={DIALOG_Z}
      headerClassName="text-left"
      title={
        <span className="text-3xl kanji-font">
          <PartGlyph part={part} /> →{" "}
          <span className="text-lime-700 dark:text-lime-400">
            {sounds.join("・")}
          </span>
        </span>
      }
      description={`Kanji the sound hint of ${part} is right for`}
      bodyClassName="px-6 text-left"
    >
      {info.ownReading !== "" && (
        <p className="mb-2 text-sm text-muted-foreground">
          On its own,{" "}
          <span className="kanji-font">
            <PartGlyph part={part} />
          </span>{" "}
          is{" "}
          <span className="font-bold text-foreground">{info.ownReading}</span>.
        </p>
      )}
      <Accordion type="multiple" defaultValue={[rightTitle, wrongTitle]}>
        <SubsectionAccordionItem title={rightTitle}>
          <KanjiTiles kanjis={info.right} right onOpenKanji={onOpenKanji} />
        </SubsectionAccordionItem>
        {info.wrong.length > 0 && (
          <SubsectionAccordionItem title={wrongTitle}>
            <KanjiTiles
              kanjis={info.wrong}
              right={false}
              onOpenKanji={onOpenKanji}
            />
          </SubsectionAccordionItem>
        )}
        <SubsectionAccordionItem title="How sound hints work">
          <dl className="space-y-3">
            {HOW_IT_WORKS.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-bold">{question}</dt>
                <dd className="text-muted-foreground">{answer}</dd>
              </div>
            ))}
          </dl>
        </SubsectionAccordionItem>
      </Accordion>
    </ScrollableDialogContent>
  );
};
