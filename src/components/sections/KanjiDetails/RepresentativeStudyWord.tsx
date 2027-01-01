import { SectionLoading } from "@/components/common/SectionLoading";
import {
  useAnchorWordsForDetails,
  type LoadingAnchorWords,
} from "@/providers/kanji-representative-word-hooks";
import {
  AnchorWordsLoading,
  BadgeBone,
  GlossBone,
  ReadingsBone,
  TagsBone,
} from "./AnchorWordsLoading";
import {
  AnchorWordsModal,
  WhatIsARepresentativeStudyWord,
} from "./AnchorWordsModal";
import {
  ANCHOR_TIER_LABELS,
  hasAnchorRanks,
  isUnofficialReading,
  UNOFFICIAL_READING_EMOJI,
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
import {
  vocabExternalLinks,
  vocabExternalLinksCore,
} from "@/lib/external-links";
import { ExpandViewButton } from "@/components/common/ExpandViewButton";
import { Table, TableBody, TableRow } from "@/components/ui/table";
import { LabelCell, TableCellGrow } from "./General";
import { WordMeanings } from "@/components/common/WordMeanings";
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
 * The core dictionary links, then "+N" that reveals the rest (the ones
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
          aria-label={`Show ${vocabExternalLinksMore.length} more links for ${word}`}
          onClick={() => setShowMore(true)}
          className="inline-flex items-center px-3 py-1 text-xs font-bold transition-colors border border-dashed rounded-full border-foreground/30 hover:bg-accent hover:text-accent-foreground"
        >
          +{vocabExternalLinksMore.length}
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

/**
 * One anchor word's table: the word, readings, gloss, tags, flags, tier, links. No
 * Links row and no "seen" tag inside the game's kanji info modal
 * (PopoverActionsContext off).
 */
const AnchorWordGeneral = ({
  anchor,
  inModal,
  loading,
}: {
  anchor: AnchorWord;
  inModal: boolean;
  /** Only the word (and the main one's readings) is known yet. */
  loading: boolean;
}) => {
  const isInDrawer = usePopoverActions();
  const { word, readings, englishGloss, tier, tags } = anchor;
  const reading = readings.join("・");
  // Null unless "Prefer Indonesian vocabulary glosses" is on and the word has one.
  const indonesianGloss = useIndonesianGloss(word);

  // While loading, a row with a `bone` shows that instead of its content.
  const rows: {
    label: string;
    description: ReactNode;
    content: ReactNode;
    bone?: ReactNode;
  }[] = [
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
          <p>
            {UNOFFICIAL_READING_EMOJI} Not an official (常用漢字表) reading of
            the kanji.
          </p>
        </div>
      ),
      content: readings.map((r) => (
        <RomajiBadge
          key={r}
          kana={r}
          className="text-lg"
          unofficial={isUnofficialReading(tags, r)}
        />
      )),
      // The main word's readings are known from the start.
      bone: readings.length === 0 ? <ReadingsBone /> : undefined,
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
      bone: <GlossBone />,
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
      bone: <TagsBone />,
    },
    {
      label: "Flags",
      description: (
        <div className="space-y-2">
          <p>👤 Name: a proper noun.</p>
          <p>⚠️ Alt: usually written with a different spelling.</p>
          <p>⚠️ UK: usually written in kana.</p>
          {isInDrawer && (
            <p>
              👀 seen: checked by our team (☝️ kept, ✌️ suggested, 🖖 reviewed).
            </p>
          )}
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
      bone: <BadgeBone />,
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
      bone: <BadgeBone />,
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
        {rows.map(({ label, description, content, bone }) => (
          <TableRow key={label} className="text-left">
            <LabelCell label={label} description={description} />
            <TableCellGrow>
              {loading && bone ? (
                bone
              ) : content == null ? (
                <div> - </div>
              ) : (
                <div
                  className={cn(
                    "flex flex-wrap items-center gap-1",
                    // Fades in where its placeholder was.
                    bone != null && "animate-fade-in-fast"
                  )}
                >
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
 * One anchor word in collapsible parts: General Information, Frequency
 * Ranks (when the word is in a list), Vocabulary Details, and AI Explain (only
 * with AI study tools set up). Small headers inside the kanji details' own
 * Anchor Words section, like Character Structure; in the modal there is no
 * section around them, so they get the kanji drawer's big headers.
 */
const AnchorWordPanel = ({
  anchor,
  inModal,
  loading,
  openSections,
  onOpenSectionsChange,
}: {
  anchor: AnchorWord;
  inModal: boolean;
  /** Only the word (and the main one's readings) is known yet. */
  loading: boolean;
  /** Titles of the open parts, shared by the main and secondary words. */
  openSections: string[];
  onOpenSectionsChange: (titles: string[]) => void;
}) => {
  const [aiSettings] = useAiExplainSettings();
  const { word, readings, englishGloss, ranks } = anchor;

  const sections: { title: string; content: ReactNode }[] = [
    {
      title: GENERAL,
      content: (
        <AnchorWordGeneral
          anchor={anchor}
          inModal={inModal}
          loading={loading}
        />
      ),
    },
    // Listed while loading too: nearly every word has ranks.
    ...(loading || hasAnchorRanks(ranks)
      ? [
          {
            title: "Frequency Ranks",
            content: loading ? (
              <SectionLoading label="Loading frequency ranks" delayed />
            ) : (
              <AnchorWordFrequencyRanks word={word} ranks={ranks} />
            ),
          },
        ]
      : []),
    { title: "Vocabulary Details", content: <VocabDetailsComingSoon /> },
    ...(isAiToolReady(aiSettings, "anchorWord")
      ? [
          {
            title: "AI Explain",
            // The prompt needs the word's readings and gloss.
            content: loading ? (
              <SectionLoading label="Loading AI controls" />
            ) : (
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
        open={openSections.includes(title)}
        onOpenChange={(open) =>
          onOpenSectionsChange(
            open
              ? [...openSections, title]
              : openSections.filter((t) => t !== title)
          )
        }
      >
        {content}
      </SimpleAccordion>
    ));
  }

  return (
    <Accordion
      type="multiple"
      value={openSections}
      onValueChange={onOpenSectionsChange}
      className="pl-4"
    >
      {sections.map(({ title, content }) => (
        <SubsectionAccordionItem key={title} title={title}>
          {content}
        </SubsectionAccordionItem>
      ))}
    </Accordion>
  );
};

export type AnchorTab = "main" | "secondary";

const TabLabel = ({ name, word }: { name: string; word: string }) => (
  <span className="whitespace-nowrap">
    {name} · <span className="kanji-font">{word}</span>
  </span>
);

/** One panel, or Main / Secondary tabs when there is a secondary word. */
export const AnchorWordTabs = ({
  anchors,
  inModal = false,
  initialTab = "main",
}: {
  anchors: LoadingAnchorWords;
  inModal?: boolean;
  initialTab?: AnchorTab;
}) => {
  const [tab, setTab] = useState<AnchorTab>(initialTab);
  // Kept here, not in the panel, so switching tabs keeps the same parts open.
  const [openSections, setOpenSections] = useState([GENERAL]);
  const { main, secondary, status } = anchors;
  const loading = status === "loading";
  // Arrowing to a kanji without a secondary word falls back to the main one.
  const shown: AnchorTab = secondary ? tab : "main";

  if (!secondary) {
    return (
      <AnchorWordPanel
        anchor={main}
        inModal={inModal}
        loading={loading}
        openSections={openSections}
        onOpenSectionsChange={setOpenSections}
      />
    );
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
          loading={loading}
          openSections={openSections}
          onOpenSectionsChange={setOpenSections}
        />
      </div>
    </Tabs>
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
  const anchors = useAnchorWordsForDetails(kanji);
  const [modalOpen, setModalOpen] = useState(false);

  if (anchors === "no-index") {
    return (
      <div className="py-3 text-left">
        <AnchorWordsLoading />
      </div>
    );
  }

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
