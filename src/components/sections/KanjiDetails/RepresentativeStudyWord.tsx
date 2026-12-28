import { SectionLoading } from "@/components/common/SectionLoading";
import { useKanjiAnchorWords } from "@/providers/kanji-representative-word-hooks";
import {
  ANCHOR_TIER_LABELS,
  hasAnchorRanks,
  isUnofficialReading,
  toTagsWordEntry,
  type AnchorWord,
} from "@/lib/kanji/anchor-words";
import { Badge } from "@/components/ui/badge";
import { SegmentedTabsList } from "@/components/ui/segmented-tabs";
import { Tabs } from "@/components/ui/tabs";
import { AnchorWordFrequencyRanks } from "./AnchorWordFrequencyRanks";
import { Accordion } from "@/components/ui/accordion";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";
import { WordTagBadges } from "./WordTagBadges";
import { WordFrequencyTags } from "./WordFrequencyTags";
import { ExampleWordPopover } from "@/components/common/ExampleWordPopover";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  vocabExternalLinks,
  vocabExternalLinksCore,
} from "@/lib/external-links";
import { InfoIcon } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { ExpandViewButton } from "@/components/common/ExpandViewButton";
import { Table, TableBody, TableRow } from "@/components/ui/table";
import { LabelCell, TableCellGrow } from "./General";
import { WordMeanings } from "@/components/common/WordMeanings";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { useIndonesianGloss } from "@/providers/indonesian-word-meanings-hooks";
import { IndonesianMeaningsCredit } from "@/components/common/IndonesianMeaningsCredit";

import { VocabActions } from "@/components/common/VocabActions";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { useAiExplainSettings } from "@/hooks/use-ai-explain";
import { isAiToolReady } from "@/lib/ai-explain/preferences";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";

const AnchorWordDetails = lazy(() => import("./AiContent/AnchorWordDetails"));

const vocabExternalLinksMore = vocabExternalLinks.slice(
  vocabExternalLinksCore.length
);

const AnchorWordLink = ({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className={cn(
      "inline-flex items-center px-3 py-1 text-xs transition-colors border border-dashed rounded-full border-foreground/30 hover:bg-accent hover:text-accent-foreground",
      className
    )}
  >
    {children}
  </a>
);

/**
 * The core dictionary links, then "· · ·" that reveals the rest (the ones
 * the vocab popover lists under "Explore in the wild").
 */
const AnchorWordLinks = ({ word }: { word: string }) => {
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-1.5 py-1">
      {vocabExternalLinksCore.map(({ name, url }) => (
        <AnchorWordLink key={name} href={url(word)}>
          {name}
        </AnchorWordLink>
      ))}
      {showMore ? (
        vocabExternalLinksMore.map(({ name, url }) => (
          <AnchorWordLink
            key={name}
            href={url(word)}
            className="animate-fade-in-fast"
          >
            {name}
          </AnchorWordLink>
        ))
      ) : (
        <button
          type="button"
          aria-label={`See more links for ${word}`}
          onClick={() => setShowMore(true)}
          className="inline-flex items-center px-3 py-1 text-xs font-bold tracking-widest transition-colors border border-dashed rounded-full border-foreground/30 hover:bg-accent hover:text-accent-foreground"
        >
          · · ·
        </button>
      )}
    </div>
  );
};

/** Vocabulary Details' body until it ships. */
const VocabDetailsComingSoon = () => (
  <p className="py-3 text-sm text-left text-muted-foreground">
    すみません 🙇 Vocabulary details are coming soon!
  </p>
);

const WhatIsARepresentativeStudyWord = () => {
  return (
    <>
      <GenericPopover
        trigger={
          <span className={cnDottedUnderlineTrigger}>
            <strong>What is an Anchor Word? (Experimental)</strong>
            <InfoIcon size={14} />
          </span>
        }
        content={
          <div className="p-4 text-xs text-left w-72">
            <p className="py-2">
              An <strong>Anchor Word</strong> is a Japanese word chosen to
              create a strong, memorable connection between a kanji and one of
              its vocabulary words. Each kanji in Kanji Heatmap has a main
              Anchor Word, and many also have a secondary one, usually with
              another reading of the kanji. No word is used by two kanji.
            </p>
            <p className="py-2">
              Anchor Words are selected by {`Kanji Heatmap's`} algorithm, which
              is still experimental and being refined. As the algorithm
              improves, Anchor Words may change over time.
            </p>
          </div>
        }
      />
    </>
  );
};

/**
 * One anchor word's table: the word, readings, gloss, tags, flags, tier, links. No
 * Links row and no "seen" tag inside the game's kanji info modal
 * (PopoverActionsContext off).
 */
const AnchorWordGeneral = ({
  anchor,
  inModal,
}: {
  anchor: AnchorWord;
  inModal: boolean;
}) => {
  const isInDrawer = usePopoverActions();
  const { word, readings, englishGloss, tier, tags } = anchor;
  const reading = readings.join("・");
  // Null unless "Prefer Indonesian vocabulary glosses" is on and the word has one.
  const indonesianGloss = useIndonesianGloss(word);

  const rows: { label: string; description: ReactNode; content: ReactNode }[] =
    [
      {
        label: "Word",
        description:
          "This Anchor Word. Tap it for its kanji, meaning and more links.",
        content: (
          <ExampleWordPopover
            word={word}
            wordTranslationOverride={englishGloss}
            readingOverride={reading}
            className="text-4xl"
            optionalSection={<WordFrequencyTags word={word} />}
            showAnchorDetails={!inModal}
          />
        ),
      },
      {
        label: "Readings",
        description: (
          <div className="space-y-2">
            <p>How the word is read.</p>
            <p>⚠️ Not an official (常用漢字表) reading of the kanji.</p>
          </div>
        ),
        content: readings.map((r) => {
          const unofficial = isUnofficialReading(tags, r);
          return (
            <RomajiBadge
              key={r}
              kana={r}
              className={cn("text-lg", unofficial && "border-dashed")}
              warning={unofficial ? "not an official reading" : undefined}
            />
          );
        }),
      },
      ...(indonesianGloss
        ? [
            {
              label: "Indonesian Gloss",
              description: (
                <>
                  A short Indonesian meaning of the word.{" "}
                  <IndonesianMeaningsCredit />
                </>
              ),
              content: (
                <div className="animate-fade-in-fast">
                  <WordMeanings gloss={indonesianGloss} className="text-sm" />
                </div>
              ),
            },
          ]
        : []),
      {
        label: "Gloss",
        description: "A short English meaning of the word.",
        content: <WordMeanings gloss={englishGloss} className="text-sm" />,
      },
      {
        label: "Tags",
        description: "Its JLPT level and the word lists it is in.",
        content: (
          <WordTagBadges
            entry={toTagsWordEntry(anchor.word, tags)}
            group="lists"
            showEmptyState
            maxVisible={Infinity}
            className="-m-1"
          />
        ),
      },
      {
        label: "Flags",
        description: (
          <div className="space-y-2">
            <p>👤 Name: a proper noun.</p>
            <p>⚠️ Alt: usually written with a different spelling.</p>
            <p>⚠️ UK: usually written in kana.</p>
            {isInDrawer && <p>👀 seen: checked by our team.</p>}
          </div>
        ),
        content: (
          <WordTagBadges
            entry={toTagsWordEntry(anchor.word, tags)}
            isName={tags.includes("name")}
            group="flags"
            showSeenTag={isInDrawer}
            showEmptyState
            maxVisible={Infinity}
            className="-m-1"
          />
        ),
      },
      {
        label: "Tier",
        description:
          "How common the word is, from one score across the frequency lists below: the 2,000 most frequent words are Basic, the next 4,000 Common, the next 6,000 Fluent, the rest Advanced.",
        content: tier ? (
          <Badge className="px-1.5 m-1 whitespace-nowrap" variant="outline">
            {tier} {ANCHOR_TIER_LABELS[tier] ?? ""}
          </Badge>
        ) : null,
      },
      {
        label: "Actions",
        description: "Hear, copy or share the word.",
        content: <VocabActions word={word} kana={reading} />,
      },
      ...(isInDrawer
        ? [
            {
              label: "Links",
              description: `Look up ${word} in dictionaries and see it used in the wild.`,
              content: <AnchorWordLinks word={word} />,
            },
          ]
        : []),
    ];

  return (
    <Table className="table-fixed">
      <TableBody>
        {rows.map(({ label, description, content }) => (
          <TableRow key={label} className="text-left">
            <LabelCell label={label} description={description} />
            <TableCellGrow>
              {content == null ? (
                <div> - </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1">
                  {content}
                </div>
              )}
            </TableCellGrow>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

const GENERAL = "General Information";

/**
 * One anchor word in collapsible parts: General Information (open at first), Frequency
 * Ranks (when the word is in a list), Vocabulary Details, and AI Explain (only
 * with AI study tools set up). Small headers inside the kanji details' own
 * Anchor Words section, like Character Structure; in the modal there is no
 * section around them, so they get the kanji drawer's big headers.
 */
const AnchorWordPanel = ({
  anchor,
  inModal,
}: {
  anchor: AnchorWord;
  inModal: boolean;
}) => {
  const [aiSettings] = useAiExplainSettings();
  const { word, readings, englishGloss, ranks } = anchor;

  const sections: { title: string; content: ReactNode }[] = [
    {
      title: GENERAL,
      content: <AnchorWordGeneral anchor={anchor} inModal={inModal} />,
    },
    ...(hasAnchorRanks(ranks)
      ? [
          {
            title: "Frequency Ranks",
            content: <AnchorWordFrequencyRanks word={word} ranks={ranks} />,
          },
        ]
      : []),
    { title: "Vocabulary Details", content: <VocabDetailsComingSoon /> },
    ...(isAiToolReady(aiSettings, "anchorWord")
      ? [
          {
            title: "AI Explain",
            content: (
              <Suspense
                fallback={<SectionLoading label="Loading AI controls" />}
              >
                <AnchorWordDetails
                  word={word}
                  reading={readings.join("・")}
                  englishGloss={englishGloss}
                />
              </Suspense>
            ),
          },
        ]
      : []),
  ];

  if (inModal) {
    return sections.map(({ title, content }) => (
      <SimpleAccordion
        key={title}
        trigger={title}
        defaultOpen={title === GENERAL}
      >
        {content}
      </SimpleAccordion>
    ));
  }

  return (
    <Accordion type="multiple" defaultValue={[GENERAL]} className="pl-4">
      {sections.map(({ title, content }) => (
        <SubsectionAccordionItem key={title} title={title}>
          {content}
        </SubsectionAccordionItem>
      ))}
    </Accordion>
  );
};

type AnchorTab = "main" | "secondary";

type KanjiAnchors = { main: AnchorWord; secondary: AnchorWord | null };

/** One panel, or Main / Secondary tabs when there is a secondary word. */
const AnchorWordTabs = ({
  anchors,
  inModal = false,
  initialTab = "main",
}: {
  anchors: KanjiAnchors;
  inModal?: boolean;
  initialTab?: AnchorTab;
}) => {
  const [tab, setTab] = useState<AnchorTab>(initialTab);
  const { main, secondary } = anchors;
  // Arrowing to a kanji without a secondary word falls back to the main one.
  const shown: AnchorTab = secondary ? tab : "main";

  if (!secondary) {
    return <AnchorWordPanel anchor={main} inModal={inModal} />;
  }

  return (
    <Tabs value={shown} onValueChange={(value) => setTab(value as AnchorTab)}>
      <div className="flex justify-start">
        <SegmentedTabsList
          value={shown}
          label="Anchor words"
          options={[
            { value: "main", label: <TabLabel name="Main" word={main.word} /> },
            {
              value: "secondary",
              label: <TabLabel name="Secondary" word={secondary.word} />,
            },
          ]}
        />
      </div>
      <div key={shown} className="pt-2 animate-fade-in-fast">
        <AnchorWordPanel
          anchor={shown === "main" ? main : secondary}
          inModal={inModal}
        />
      </div>
    </Tabs>
  );
};

/** The same anchor words, roomier, in a modal. */
const AnchorWordsModal = ({
  kanji,
  anchors,
  initialTab,
  open,
  onOpenChange,
}: {
  kanji: string;
  anchors: KanjiAnchors;
  initialTab?: AnchorTab;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <ScrollableDialogContent
      className="max-w-3xl"
      title={
        <span className="flex items-baseline gap-3">
          <span className="text-3xl kanji-font" lang="ja">
            {kanji}
          </span>
          <span className="text-base font-bold">Anchor Words</span>
        </span>
      }
      description={`The anchor words of ${kanji}`}
      bodyClassName="px-6"
    >
      <div className="space-y-3 text-left">
        <AnchorWordTabs anchors={anchors} initialTab={initialTab} inModal />
        <div className="pt-6 pl-2">
          <WhatIsARepresentativeStudyWord />
        </div>
      </div>
    </ScrollableDialogContent>
  </Dialog>
);

/**
 * The anchor words modal from a vocab popover's "⚓️ View Details": the kanji's
 * anchor words, open on the tab of `word`.
 */
export const AnchorWordDetailsModal = ({
  kanji,
  word,
  open,
  onOpenChange,
}: {
  kanji: string;
  word: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const anchors = useKanjiAnchorWords(kanji);
  if (!anchors) return null;
  return (
    <AnchorWordsModal
      kanji={kanji}
      anchors={anchors}
      initialTab={anchors.main.word === word ? "main" : "secondary"}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
};

/**
 * The kanji's anchor words; below them "Expand view" (the same thing in a
 * modal) and "What is an Anchor Word?". No "Expand view" inside the game's
 * kanji info modal (PopoverActionsContext off): it would open a modal on top
 * of that one.
 */
export const RepresentativeStudyWord = ({ kanji }: { kanji: string }) => {
  const isInDrawer = usePopoverActions();
  const anchors = useKanjiAnchorWords(kanji);
  const [modalOpen, setModalOpen] = useState(false);

  if (!anchors) {
    return (
      <div className="w-full p-4 text-base text-center">
        No Anchor Word available for {kanji}.
      </div>
    );
  }

  return (
    <div className="py-3 space-y-3 text-left">
      <AnchorWordTabs anchors={anchors} />
      <div className="flex flex-col items-start gap-2 pt-6 pl-2 text-left">
        {isInDrawer && <ExpandViewButton onClick={() => setModalOpen(true)} />}
        <WhatIsARepresentativeStudyWord />
      </div>
      <AnchorWordsModal
        kanji={kanji}
        anchors={anchors}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
};

const TabLabel = ({ name, word }: { name: string; word: string }) => (
  <span className="whitespace-nowrap">
    {name} · <span className="kanji-font">{word}</span>
  </span>
);
