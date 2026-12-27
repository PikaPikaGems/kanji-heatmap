// Kanji reading data: each reading of a kanji, how often it shows up in
// common vocabulary, and a sample word that uses it.
export type ReadingType = "KUN" | "ON";
export type FrequencyCategory = "↑" | "↔" | "↓" | "↑↑" | "↑↑↑";

export interface KanjiReadingEntrySmall {
  r: string;
  t: ReadingType;
  f: FrequencyCategory;
  w: string | null;
}

/** The long-key form of `KanjiReadingEntrySmall`. */
export type KanjiReadingEntry = {
  reading: string;
  example_word: string | null;
  frequency: FrequencyCategory;
  type: ReadingType;
};

/** Reading entries keyed by kanji. */
export type KanjiReadingsData = { [kanji: string]: KanjiReadingEntry[] };

const OFTEN = "Often Used";
const VERY_OFTEN = "Very Often Used";

/** Text shown after the arrow, e.g. "↑ Often Used". */
export const frequencyLabels: Record<FrequencyCategory, string> = {
  "↑↑↑": VERY_OFTEN,
  "↑↑": VERY_OFTEN,
  "↑": OFTEN,
  "↔": "Sometimes Used",
  "↓": "Almost Never Used",
};

/** Text colour for each category: neon cyan (most used) through red (least). */
export const frequencyColors: Record<FrequencyCategory, string> = {
  "↑↑↑": "text-neon-accent",
  "↑↑": "text-sky-400",
  "↑": "text-green-500",
  "↔": "text-yellow-500",
  "↓": "text-red-500",
};

export const readingTypeLabels: Record<ReadingType, string> = {
  KUN: "Kun'yomi",
  ON: "On'yomi",
};

export type StructuralType =
  | "shiji"
  | "shoukei"
  | "kaii"
  | "keisei"
  | "unknown"
  | "derivative"
  | "rebus"
  | "kokuji"
  | "shinjitai";

export interface KanjiStructureEntry {
  type: StructuralType;
  semantic?: string;
  phonetic?: string;
}

export type KanjiStructureData = Record<string, KanjiStructureEntry>;

// Kanjium tuple: [semantic, radicalVariant, phonetic, idsStructure, structureType]
export type KanjiumEntry = [
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
];

export type KanjiumData = Record<string, KanjiumEntry>;
export type ComponentListData = Record<string, string[]>;

export interface MultiKanjiStructureEntry {
  hlorenzi: KanjiStructureEntry | null;
  kanjium: KanjiumEntry | null;
  scott: string[] | null;
  yagays: string[] | null;
  topoKanji: string[] | null;
}

export type MultiKanjiStructureData = Record<string, MultiKanjiStructureEntry>;

const compoundIdeographic = {
  name: "Compound Ideographic",
  description:
    "A character made by combining parts that each add meaning—like a visual puzzle. For example, 休 (rest) combines 人 (person) and 木 (tree), suggesting a person leaning against a tree.",
};

const phonoSemantic = {
  name: "Phono-semantic",
  description:
    "A mix of meaning and sound: one part hints at meaning, the other at pronunciation. For example, 河 (river) has 氵 (water) for meaning and 可 (か) for sound.",
};

const pictographic = {
  name: "Pictographic",
  description:
    "A character that began as a drawing of something real and became more stylized over time. For example, 山 (mountain) and 木 (tree) still resemble their original shapes.",
};

export const structuralTypeInfoB = {
  "Compound ideograph": compoundIdeographic,
  "Phono-semantic compound": phonoSemantic,
  Pictograph: pictographic,
  Ideograph: {
    name: "Ideographic",
    description:
      "A simple symbol that represents an idea rather than a physical object. For example, 上 (up) and 下 (down) use lines to show direction.",
  },
};

export const structuralTypeInfo: Record<
  StructuralType,
  { name: string; japanese: string; description: string }
> = {
  shiji: {
    name: "Indicative",
    japanese: "指事",
    description:
      "A simple symbol that points to an idea rather than drawing it—often used for abstract concepts. For example, 上 (up) shows a line above a base, and 下 (down) shows it below.",
  },
  shoukei: {
    ...pictographic,
    japanese: "象形",
  },
  kaii: {
    ...compoundIdeographic,
    japanese: "会意",
  },
  keisei: {
    ...phonoSemantic,
    japanese: "形声",
  },
  unknown: {
    name: "Unknown",
    japanese: "不明",
    description:
      "The origin of this character isn't clearly understood—its history is uncertain or debated.",
  },
  derivative: {
    name: "Derivative",
    japanese: "転注",
    description:
      "A character whose meaning has shifted or expanded over time. For example, 楽 originally meant 'music' but also came to mean 'comfort' or 'ease.'",
  },
  rebus: {
    name: "Rebus",
    japanese: "仮借",
    description:
      "A character borrowed for its sound rather than its meaning. For example, 来 originally meant 'wheat' but was borrowed to mean 'come' because of similar pronunciation.",
  },
  kokuji: {
    name: "Japanese-made",
    japanese: "国字",
    description:
      "A character created in Japan for local needs. For example, 働 (to work) combines 人 (person) and 動 (move).",
  },
  shinjitai: {
    name: "Simplified",
    japanese: "新字体",
    description:
      "A modern simplified form introduced in Japan. For example, 国 is the simplified version of 國, and 学 comes from 學.",
  },
};

/** Marks the kanji drawer's layout, which "Single Column View" fades in. */
export const KANJI_LAYOUT_ATTRIBUTE = "data-kanji-layout";
