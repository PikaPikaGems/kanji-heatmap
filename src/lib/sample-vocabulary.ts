import { JLTPTtypes } from "@/lib/jlpt";
import { LevelColor } from "@/lib/level-colors";
import { ANCHOR_TIER_LABELS } from "@/lib/kanji/anchor-words";

// {w: '上', r: 'うえ, かみ', t: '🌱', e: '1. above 2. ...', j: 5, k: true, o: 'core1,genki'}
// word, readings (comma-separated), frequencyTier, translation, jlpt, kaishi,
// word-list tags (comma-separated, see BOOK_TAGS)
export type CommonWordEntry = {
  w: string;
  r?: string;
  t?: string;
  e?: string;
  k?: number | boolean;
  j?: number;
  o?: string;
  /** Usually spelled another way: the textbook data's flag, then the frequency data's. */
  uncommon_form?: boolean;
  uncommon_spelling?: boolean;
  /** Usually written in kana. */
  uk?: boolean;
  /**
   * Other Words only: the word in the kanji's Textbook Vocabulary that this one
   * is another spelling of (買取 → 買い取り).
   */
  same_as?: string;
};

/** Splits a comma-separated data string ("うえ, かみ") into trimmed parts. */
export const splitList = (value?: string) =>
  (value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && part !== "-");

// Word-list tags in display priority order (first = shown first).
// Tags in the same `series` are levels of one list; lower `level` = more basic.
// `color` is the level color of the tint (User Preferences → "Color-tint word
// tags"); Shin and Bun take theirs from `jlpt`. `dot` shows a level-color
// square before the label.
export const BOOK_TAGS: {
  id: string;
  label: string;
  jlpt?: JLTPTtypes;
  color?: LevelColor;
  dot?: boolean;
  series?: string;
  level?: number;
}[] = [
  { id: "shin4", label: "Shin N4", jlpt: "n4", series: "shin", level: 1 },
  { id: "shin3", label: "Shin N3", jlpt: "n3", series: "shin", level: 2 },
  { id: "shin2", label: "Shin N2", jlpt: "n2", series: "shin", level: 3 },
  { id: "shin1", label: "Shin N1", jlpt: "n1", series: "shin", level: 4 },
  { id: "bun5", label: "Bun N5", jlpt: "n5", series: "bun", level: 1 },
  { id: "bun4", label: "Bun N4", jlpt: "n4", series: "bun", level: 2 },
  { id: "bun3", label: "Bun N3", jlpt: "n3", series: "bun", level: 3 },
  { id: "bun2", label: "Bun N2", jlpt: "n2", series: "bun", level: 4 },
  { id: "bun1", label: "Bun N1", jlpt: "n1", series: "bun", level: 5 },
  { id: "jpdb6k", label: "JPDB 6k", color: "skyBlue" },
  { id: "jiten6k", label: "Jiten.moe 6k", color: "skyBlue" },
  {
    id: "core1",
    label: "Core 1",
    color: "green",
    dot: true,
    series: "core",
    level: 1,
  },
  {
    id: "core2",
    label: "Core 2",
    color: "skyBlue",
    dot: true,
    series: "core",
    level: 2,
  },
  {
    id: "core3",
    label: "Core 3",
    color: "pink",
    dot: true,
    series: "core",
    level: 3,
  },
  {
    id: "klvl1",
    label: "K Lvl 1",
    color: "mint",
    dot: true,
    series: "klvl",
    level: 1,
  },
  {
    id: "klvl2",
    label: "K Lvl 2",
    color: "green",
    dot: true,
    series: "klvl",
    level: 2,
  },
  {
    id: "klvl3",
    label: "K Lvl 3",
    color: "skyBlue",
    dot: true,
    series: "klvl",
    level: 3,
  },
  {
    id: "klvl4",
    label: "K Lvl 4",
    color: "violet",
    dot: true,
    series: "klvl",
    level: 4,
  },
  {
    id: "klvl5",
    label: "K Lvl 5",
    color: "pink",
    dot: true,
    series: "klvl",
    level: 5,
  },
  { id: "genki", label: "📗 Genki", color: "green" },
  {
    id: "minna1",
    label: "📗 Minna 1",
    color: "green",
    series: "minna",
    level: 1,
  },
  {
    id: "minna2",
    label: "📘 Minna 2",
    color: "skyBlue",
    series: "minna",
    level: 2,
  },
  { id: "tobira", label: "📙 Tobira", color: "pink" },
  { id: "quartet", label: "📙 Quartet", color: "pink" },
  { id: "kklc", label: "7.3k Words" },
  { id: "kic", label: "KIC" },
  { id: "wk", label: "WK" },
];

/**
 * Known word-list tags of an entry, sorted by BOOK_TAGS priority; unknown tags
 * are dropped, and only the most basic level of each series is kept.
 */
export const getBookTags = (entry: CommonWordEntry) => {
  const ids = new Set(splitList(entry.o));
  const tags = BOOK_TAGS.filter((tag) => ids.has(tag.id));
  return tags.filter(
    (tag) =>
      tag.series == null ||
      !tags.some(
        (other) =>
          other.series === tag.series && (other.level ?? 0) < (tag.level ?? 0)
      )
  );
};

export const FreqCategoryMap: Record<string, string> = {
  "🌱": "basic",
  "☘️": "common",
  "🌷": "fluent",
  //   "📚": "advanced",
  //   "🦉": "unranked",
  //   "🌶️": "niche"
};

// Textbook pages carry the frequency tier as a tag ("basic" … "unranked");
// as the tier emoji, like the kanji-common-words pages' `t`.
const TIER_TAG_EMOJI: Record<string, string> = Object.fromEntries(
  Object.entries(ANCHOR_TIER_LABELS).map(([emoji, label]) => [
    label.toLowerCase(),
    emoji,
  ])
);

// The textbook JSON stores each word as a tuple; jlpt and tags are optional
// trailing members (tags is a comma-separated list like "kaishi, alt, genki").
// A second spelling (河 on the 河 page, the word 川) has a fifth member, the
// word it belongs to. The app ignores it: most second spellings are normal ones
// (登る, 速い), and the unusual ones have the "alt" tag.
export type TextbookWordTuple = [
  reading: string,
  translation: string,
  jlpt?: string | number,
  tags?: string | null,
  variantOf?: string,
];
export type TextbookWordEntry = Record<string, TextbookWordTuple>;

export const toCommonWordEntries = (
  words: TextbookWordEntry
): CommonWordEntry[] =>
  Object.entries(words).map(([word, [reading, translation, jlpt, tags]]) => {
    const tagsArray = splitList(tags ?? undefined);
    const bookTags = tagsArray.filter((tag) =>
      BOOK_TAGS.some((bookTag) => bookTag.id === tag)
    );
    const tierTag = tagsArray.find((tag) => tag in TIER_TAG_EMOJI);
    return {
      w: word,
      r: reading,
      t: tierTag ? TIER_TAG_EMOJI[tierTag] : undefined,
      e: translation,
      j: Number(jlpt),
      k: tagsArray.includes("kaishi"),
      o: bookTags.length > 0 ? bookTags.join(",") : undefined,
      uncommon_form: tagsArray.includes("alt"),
      uk: tagsArray.includes("uk") || undefined,
    };
  });
