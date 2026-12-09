import { SectionLoading } from "@/components/common/SectionLoading";
import { useKanjiAnchorWords } from "@/providers/kanji-representative-word-hooks";
import {
  ANCHOR_TIER_LABELS,
  hasAnchorRanks,
  toTagsWordEntry,
  type AnchorWord,
} from "@/lib/kanji/anchor-words";
import { Badge } from "@/components/ui/badge";
import { SegmentedTabsList } from "@/components/ui/segmented-tabs";
import { Tabs } from "@/components/ui/tabs";
import { AnchorWordFrequencyRanks } from "./AnchorWordFrequencyRanks";
import { Accordion } from "@/components/ui/accordion";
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
import { Table, TableBody, TableRow } from "@/components/ui/table";
import { LabelCell, TableCellGrow } from "./General";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { useIndonesianGloss } from "@/providers/indonesian-word-meanings-hooks";
import { IndonesianMeaningsCredit } from "@/components/common/IndonesianMeaningsCredit";

import { VocabActions } from "@/components/common/VocabActions";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { useAiExplainSettings } from "@/hooks/use-ai-explain";
import { isAiToolReady } from "@/lib/ai-explain/preferences";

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
            <strong>What is an Anchor Word? (Experimental Feature)</strong>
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

/** One anchor word's table: the word, readings, gloss, tags, tier, links. */
const AnchorWordGeneral = ({ anchor }: { anchor: AnchorWord }) => {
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
          />
        ),
      },
      {
        label: "Readings",
        description: "How the word is read.",
        content: readings.map((r) => (
          <RomajiBadge key={r} kana={r} className="text-lg" />
        )),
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
                <span className="text-sm font-bold animate-fade-in-fast">
                  {indonesianGloss}
                </span>
              ),
            },
          ]
        : []),
      {
        label: "Gloss",
        description: "A short English meaning of the word.",
        content: <span className="text-sm font-bold">{englishGloss}</span>,
      },
      {
        label: "Tags",
        description:
          "Its JLPT level, whether it was handpicked or reviewed, and the word lists it is in.",
        content:
          tags.length > 0 ? (
            <WordTagBadges
              entry={toTagsWordEntry(anchor.word, tags)}
              isName={tags.includes("name")}
              maxVisible={Infinity}
              className="-m-1"
            />
          ) : null,
      },
      {
        label: "Tier",
        description:
          "How common the word is, from one score across the frequency lists below: the 2,000 most frequent words are Basic, the next 4,000 Common, the next 6,000 Fluent, the rest Advanced.",
        content: tier ? (
          <Badge className="px-2 m-1 whitespace-nowrap" variant="outline">
            {tier} {ANCHOR_TIER_LABELS[tier] ?? ""}
          </Badge>
        ) : null,
      },
      {
        label: "Actions",
        description: "Hear, copy or share the word.",
        content: <VocabActions word={word} kana={reading} />,
      },
      {
        label: "Links",
        description: `Look up ${word} in dictionaries and see it used in the wild.`,
        content: <AnchorWordLinks word={word} />,
      },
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

const GENERAL = "General";

/**
 * One anchor word in collapsible parts, like Character Structure: General
 * (open at first), Frequency Ranks (when the word is in a list), Vocabulary
 * Details, and AI Explain (only with AI study tools set up).
 */
const AnchorWordPanel = ({ anchor }: { anchor: AnchorWord }) => {
  const [aiSettings] = useAiExplainSettings();
  const { word, readings, englishGloss, ranks } = anchor;

  return (
    <Accordion
      type="multiple"
      defaultValue={[GENERAL]}
      className="flex flex-col gap-2"
    >
      <SubsectionAccordionItem variant="card" title={GENERAL}>
        <AnchorWordGeneral anchor={anchor} />
      </SubsectionAccordionItem>
      {hasAnchorRanks(ranks) && (
        <SubsectionAccordionItem variant="card" title="Frequency Ranks">
          <AnchorWordFrequencyRanks word={word} ranks={ranks} />
        </SubsectionAccordionItem>
      )}
      <SubsectionAccordionItem variant="card" title="Vocabulary Details">
        <VocabDetailsComingSoon />
      </SubsectionAccordionItem>
      {isAiToolReady(aiSettings, "anchorWord") && (
        <SubsectionAccordionItem variant="card" title="AI Explain">
          <Suspense fallback={<SectionLoading label="Loading AI controls" />}>
            <AnchorWordDetails
              word={word}
              reading={readings.join("・")}
              englishGloss={englishGloss}
            />
          </Suspense>
        </SubsectionAccordionItem>
      )}
    </Accordion>
  );
};

type AnchorTab = "main" | "secondary";

/**
 * The kanji's anchor words: one panel, or Main / Secondary tabs when it has
 * a secondary word.
 */
export const RepresentativeStudyWord = ({ kanji }: { kanji: string }) => {
  const anchors = useKanjiAnchorWords(kanji);
  const [tab, setTab] = useState<AnchorTab>("main");

  if (!anchors) {
    return (
      <div className="w-full p-4 text-base text-center">
        No Anchor Word available for {kanji}.
      </div>
    );
  }

  const { main, secondary } = anchors;
  // Arrowing to a kanji without a secondary word falls back to the main one.
  const shown: AnchorTab = secondary ? tab : "main";

  return (
    <div className="py-3 space-y-3 text-left">
      {secondary ? (
        <Tabs
          value={shown}
          onValueChange={(value) => setTab(value as AnchorTab)}
        >
          <div className="flex justify-start">
            <SegmentedTabsList
              value={shown}
              label="Anchor words"
              options={[
                {
                  value: "main",
                  label: <TabLabel name="Main" word={main.word} />,
                },
                {
                  value: "secondary",
                  label: <TabLabel name="Secondary" word={secondary.word} />,
                },
              ]}
            />
          </div>
          <div key={shown} className="pt-2 animate-fade-in-fast">
            <AnchorWordPanel anchor={shown === "main" ? main : secondary} />
          </div>
        </Tabs>
      ) : (
        <AnchorWordPanel anchor={main} />
      )}
      <div className="pt-6 pl-2 text-left">
        <WhatIsARepresentativeStudyWord />
      </div>
    </div>
  );
};

const TabLabel = ({ name, word }: { name: string; word: string }) => (
  <span className="whitespace-nowrap">
    {name} · <span className="kanji-font">{word}</span>
  </span>
);
