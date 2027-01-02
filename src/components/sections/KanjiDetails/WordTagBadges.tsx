import { useState } from "react";
import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { BadgeWithPopover } from "@/components/common/BadgeWithPopover";
import { ExternalTextLink } from "@/components/common/ExternalTextLink";
import { ShowAllBadge } from "@/components/common/ShowAllBadge";
import { Badge } from "@/components/ui/badge";
import { DottedSeparator } from "@/components/ui/dotted-separator";
import { JLPTListItems, JLTPTtypes } from "@/lib/jlpt";
import { LEVEL_COLORS, LevelColor } from "@/lib/level-colors";
import { LevelSquare } from "@/components/common/LevelSquare";
import { useWordTagTint } from "@/hooks/use-word-tag-tint";
import { outLinks } from "@/lib/external-links";
import { cn } from "@/lib/utils";
import {
  CommonWordEntry,
  FreqCategoryMap,
  getBookTags,
  splitList,
} from "@/lib/sample-vocabulary";

// Leveled word lists, shown in the word-list popover as more basic → more advanced.
const BOOK_LEVEL_RANGES = [
  ["📗 Minna 1", "📘 Minna 2"],
  ["Core 1", "Core 3"],
  ["Shin N4", "Shin N1"],
  ["Bun N5", "Bun N1"],
  ["K Lvl 1", "K Lvl 5"],
];

// The tint of each frequency tier and of Kaishi (a beginner deck), when
// "Color-tint word tags" is on.
const TIER_COLORS: Record<string, LevelColor> = {
  "🌱": "mint",
  "☘️": "skyBlue",
  "🌷": "pink",
};
const KAISHI_COLOR: LevelColor = "mint";

type BookTag = ReturnType<typeof getBookTags>[number];

type WordTag =
  | { kind: "kaishi" }
  | { kind: "jlpt"; jlpt: JLTPTtypes }
  | { kind: "seen"; label: string }
  | { kind: "tier"; tier: string; label: string }
  | ({ kind: "book" } & BookTag)
  | { kind: "kana" }
  | { kind: "variant" }
  | { kind: "name" };

/**
 * How an anchor word was checked: "seen-kept", "seen-suggested" or "seen-checked"
 * (jp-misc-data `anchor-words/reviewed_words.py`). For the team only, until
 * the anchor words are final.
 */
const SEEN_TAG_PREFIX = "seen-";
const SEEN_EMOJIS: Record<string, string> = {
  kept: "☝️",
  suggested: "✌️",
  checked: "🖖",
};

/** What an anchor word's Flags row shows, apart from its other tags. */
const FLAG_KINDS: WordTag["kind"][] = ["name", "kana", "variant", "seen"];

/** The word is usually written another way (UK, Alt): what the games show. */
const SPELLING_KINDS: WordTag["kind"][] = ["kana", "variant"];

type WordTagGroup = "all" | "flags" | "spelling" | "lists";

const isInGroup = (kind: WordTag["kind"], group: WordTagGroup) => {
  if (group === "all") return true;
  if (group === "spelling") return SPELLING_KINDS.includes(kind);
  return FLAG_KINDS.includes(kind) === (group === "flags");
};

/**
 * Tags in display priority: JLPT, name, usually in kana, variant, seen,
 * Kaishi, frequency tier, word lists (in BOOK_TAGS order).
 */
const getWordTags = (
  entry: CommonWordEntry,
  isName: boolean,
  showSeenTag: boolean
): WordTag[] => {
  const tags: WordTag[] = [];

  const jlptNum = entry.j ? Number(entry.j) : -1;
  if ([1, 2, 3, 4, 5].includes(jlptNum)) {
    tags.push({ kind: "jlpt", jlpt: `n${jlptNum}` as JLTPTtypes });
  }

  if (isName) tags.push({ kind: "name" });
  if (entry.uk) tags.push({ kind: "kana" });
  if (entry.uncommon_form || entry.uncommon_spelling) {
    tags.push({ kind: "variant" });
  }

  const seenTag = splitList(entry.o).find((tag) =>
    tag.startsWith(SEEN_TAG_PREFIX)
  );
  if (showSeenTag && seenTag) {
    tags.push({ kind: "seen", label: seenTag.slice(SEEN_TAG_PREFIX.length) });
  }

  if (entry.k === true || entry.k === 1) tags.push({ kind: "kaishi" });

  const tierLabel = entry.t ? FreqCategoryMap[entry.t] : undefined;
  if (entry.t && tierLabel) {
    tags.push({ kind: "tier", tier: entry.t, label: tierLabel });
  }

  getBookTags(entry).forEach((tag) => tags.push({ kind: "book", ...tag }));
  return tags;
};

/** A word list's level color: its JLPT level's, or its own. */
const bookTagColors = (tag: BookTag) =>
  tag.jlpt ? JLPTListItems[tag.jlpt] : tag.color && LEVEL_COLORS[tag.color];

const WordTagBadge = ({ tag, tinted }: { tag: WordTag; tinted: boolean }) => {
  if (tag.kind === "name") {
    return (
      <BadgeWithPopover
        name="👤 Name"
        desc="A proper noun: a person's name or a place, from the JMnedict names dictionary. Not an everyday word."
        className="px-1.5"
      />
    );
  }
  if (tag.kind === "seen") {
    return (
      <Badge className="px-1.5 m-1 whitespace-nowrap" variant="outline">
        👀 seen {SEEN_EMOJIS[tag.label]}
      </Badge>
    );
  }
  if (tag.kind === "kaishi") {
    return (
      <BadgeWithPopover
        name="🌱🌱 Kaishi 1.5k"
        desc="This word is included in Kaishi 1.5k - a free, modern, modular Japanese Anki deck for beginners"
        className={cn("px-1.5", tinted && LEVEL_COLORS[KAISHI_COLOR].cnTint)}
      />
    );
  }
  if (tag.kind === "jlpt") {
    return <JLPTBadge jlpt={tag.jlpt} />;
  }
  if (tag.kind === "tier") {
    const color = TIER_COLORS[tag.tier];
    return (
      <Badge
        className={cn(
          "px-1.5 m-1 whitespace-nowrap",
          tinted && color && LEVEL_COLORS[color].cnTint
        )}
        variant="outline"
      >
        {tag.tier} {tag.label}
      </Badge>
    );
  }
  if (tag.kind === "book") {
    const colors = bookTagColors(tag);
    const showSquare = colors && (tag.jlpt || tag.dot);
    return (
      <BadgeWithPopover
        name={
          showSquare ? (
            <span className="inline-flex items-center">
              <LevelSquare colorCn={colors.cn} />
              {tag.label}
            </span>
          ) : (
            tag.label
          )
        }
        className={cn("px-1.5", tinted && colors && colors.cnTint)}
        desc={
          <>
            These word lists are community-maintained and may differ from the
            official editions.{" "}
            <ExternalTextLink
              href={outLinks.githubContentIssue}
              text="Suggest an edit."
            />
            <DottedSeparator className="my-2" />
            <p className="mb-1 font-bold">Levels: more basic → more advanced</p>
            <ul className="space-y-0.5">
              {BOOK_LEVEL_RANGES.map(([from, to]) => (
                <li key={from}>
                  {from} → {to}
                </li>
              ))}
            </ul>
          </>
        }
      />
    );
  }
  if (tag.kind === "kana") {
    return (
      <BadgeWithPopover
        name="⚠️ UK"
        desc="Usually kana: this word is usually written in kana, without this kanji"
        className="px-1.5"
      />
    );
  }
  // "variant"
  return (
    <BadgeWithPopover
      name="⚠️ Alt"
      desc="Alternative spelling: this word is usually written with a different spelling"
      className="px-1.5"
    />
  );
};

const tagKey = (tag: WordTag) => (tag.kind === "book" ? tag.id : tag.kind);

/**
 * Shows the top tags of a word; the rest are revealed by a "+N" badge,
 * which always hides at least two (a single extra tag just shows).
 */
export const WordTagBadges = ({
  entry,
  isName = false,
  showSeenTag = false,
  group = "all",
  showEmptyState = false,
  maxVisible = 3,
  className,
}: {
  entry: CommonWordEntry;
  /** A proper noun: shows a "Name" badge. */
  isName?: boolean;
  /** Only the kanji drawer's anchor words show it. */
  showSeenTag?: boolean;
  /**
   * Only the flags (name, usually in kana, variant, seen), only the spelling
   * flags (usually in kana, variant), or only what isn't a flag.
   */
  group?: WordTagGroup;
  showEmptyState?: boolean;
  maxVisible?: number;
  className?: string;
}) => {
  const [showAll, setShowAll] = useState(false);
  const [tinted] = useWordTagTint();
  const tags = getWordTags(entry, isName, showSeenTag).filter((tag) =>
    isInGroup(tag.kind, group)
  );

  if (tags.length === 0) {
    return showEmptyState ? <>-</> : null;
  }

  const collapsed = !showAll && tags.length > maxVisible + 1;
  const visibleTags = collapsed ? tags.slice(0, maxVisible) : tags;
  const hiddenCount = tags.length - visibleTags.length;

  return (
    // Keyed so the full list fades in when "+N" opens it.
    <div
      key={String(showAll)}
      className={cn(
        "flex flex-wrap items-center",
        showAll && "animate-fade-in-fast",
        className
      )}
    >
      {visibleTags.map((tag) => (
        <WordTagBadge key={tagKey(tag)} tag={tag} tinted={tinted} />
      ))}
      {collapsed && (
        <ShowAllBadge
          hiddenCount={hiddenCount}
          label={`Show ${hiddenCount} more tags`}
          onClick={() => setShowAll(true)}
          className="px-1.5 m-1"
        />
      )}
    </div>
  );
};
