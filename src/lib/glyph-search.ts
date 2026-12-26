/**
 * Our own parts breakdown (`public/json/v2/glyph_search.json`), for the
 * "Glyphs ♥️" search. jp-misc-data builds it (scripts/glyph-search.mjs) and
 * decides each glyph's type.
 */

import type { GlyphSearchOptions } from "@/lib/settings/settings";

/** Every glyph has one type. In the order the app lists them. */
export const GLYPH_TYPE_ARR = [
  "radical",
  "unofficial",
  "variant",
  "stroke",
  "kanji",
] as const;

export type GlyphType = (typeof GLYPH_TYPE_ARR)[number];

/**
 * `direct`: the kanji that split into the glyph (必: 秘 泌). `deeper`: the
 * other kanji that have it further inside (必: 密 蜜). Neither lists the glyph
 * itself.
 */
export type GlyphSearchFile = [
  glyph: string,
  type: GlyphType,
  strokes: number,
  direct: string,
  deeper: string,
][];

/** How many kanji the search finds: at any depth, and with direct parts only. */
export type GlyphCounts = { all: number; directOnly: number };

export type GlyphDrawerEntry = {
  glyph: string;
  type: GlyphType;
  strokes: number;
  counts: GlyphCounts;
  /** The same when variants also match the original glyph. */
  countsWithOriginal: GlyphCounts;
  /** It hints at the reading of kanji that have it (青: 晴 清). */
  isSoundHint: boolean;
};

type PartsOfKanji = Record<string, Set<string>>;

/** Kanji → the glyphs that find it. A kanji always finds itself. */
type GlyphSearchIndexes = { all: PartsOfKanji; directOnly: PartsOfKanji };

export type GlyphSearch = {
  file: GlyphSearchFile;
  indexes: GlyphSearchIndexes;
  /** The same when variants also match the original glyph. */
  indexesWithOriginal: GlyphSearchIndexes;
};

/**
 * The glyphs in a search text. A glyph is one character, plus the stars of a
 * form we name ourselves: 口戈*𧘇** is 口, 戈* and 𧘇**.
 */
export const splitGlyphs = (text: string): string[] =>
  text.match(/[^*]\*{0,2}/gu) ?? [];

/**
 * The file with each variant also in the kanji of the glyph it varies, and in
 * that glyph itself: 食* gets 食 and its 養 餌. A variant whose original isn't a
 * glyph of its own (揺*) stays as it is.
 */
const withOriginals = (file: GlyphSearchFile): GlyphSearchFile => {
  const rows = new Map(file.map((row) => [row[0], row]));
  return file.map((row) => {
    const [glyph, type, strokes, direct, deeper] = row;
    const original =
      type === "variant" ? rows.get(glyph.replace(/\*+$/, "")) : undefined;
    if (original == null) return row;

    const [originalGlyph, originalType, , originalDirect, originalDeeper] =
      original;
    const own = originalType === "kanji" ? originalGlyph : "";
    const allDirect = new Set(direct + own + originalDirect);
    const allDeeper = [...new Set(deeper + originalDeeper)].filter(
      (kanji) => !allDirect.has(kanji)
    );
    return [glyph, type, strokes, [...allDirect].join(""), allDeeper.join("")];
  });
};

const toIndexes = (file: GlyphSearchFile): GlyphSearchIndexes => {
  const all: PartsOfKanji = {};
  const directOnly: PartsOfKanji = {};
  const add = (index: PartsOfKanji, kanji: string, glyph: string) =>
    (index[kanji] ??= new Set()).add(glyph);

  for (const [glyph, , , direct, deeper] of file) {
    // The glyph whole, not its characters: 食* must not find 食.
    for (const kanji of [glyph, ...direct]) {
      add(all, kanji, glyph);
      add(directOnly, kanji, glyph);
    }
    for (const kanji of deeper) add(all, kanji, glyph);
  }
  return { all, directOnly };
};

export const prepareGlyphSearch = (file: GlyphSearchFile): GlyphSearch => ({
  file,
  indexes: toIndexes(file),
  indexesWithOriginal: toIndexes(withOriginals(file)),
});

const toCounts = ([
  ,
  type,
  ,
  direct,
  deeper,
]: GlyphSearchFile[number]): GlyphCounts => {
  const own = type === "kanji" ? 1 : 0;
  const inDirect = [...direct].length;
  return {
    all: inDirect + [...deeper].length + own,
    // 0 for a glyph no kanji splits into: the drawer leaves it out.
    directOnly: inDirect === 0 ? 0 : inDirect + own,
  };
};

/** How many kanji the search finds for the glyph with these options. */
export const countMatches = (
  {
    counts,
    countsWithOriginal,
  }: Pick<GlyphDrawerEntry, "counts" | "countsWithOriginal">,
  { directPartsOnly, variantsMatchOriginal }: GlyphSearchOptions
) => {
  const { all, directOnly } = variantsMatchOriginal
    ? countsWithOriginal
    : counts;
  return directPartsOnly ? directOnly : all;
};

/** The drawer's glyphs, in the file's order: in most kanji first. */
export const toGlyphDrawer = (
  file: GlyphSearchFile,
  soundParts: Record<string, unknown>
): GlyphDrawerEntry[] => {
  const originals = withOriginals(file);
  return file.map((row, index) => {
    const [glyph, type, strokes] = row;
    return {
      glyph,
      type,
      strokes,
      counts: toCounts(row),
      countsWithOriginal: toCounts(originals[index]),
      isSoundHint: glyph in soundParts,
    };
  });
};
