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
  /** The same when a glyph and its variants count as one. */
  countsMerged: GlyphCounts;
  /** It hints at the reading of kanji that have it (青: 晴 清). */
  isSoundHint: boolean;
};

type PartsOfKanji = Record<string, Set<string>>;

/** Kanji → the glyphs that find it. A kanji always finds itself. */
type GlyphSearchIndexes = { all: PartsOfKanji; directOnly: PartsOfKanji };

export type GlyphSearch = {
  file: GlyphSearchFile;
  indexes: GlyphSearchIndexes;
  /** The same when a glyph and its variants count as one. */
  indexesMerged: GlyphSearchIndexes;
};

/**
 * The glyphs in a search text. A glyph is one character, plus the stars of a
 * form we name ourselves: 口戈*𧘇** is 口, 戈* and 𧘇**.
 */
export const splitGlyphs = (text: string): string[] =>
  text.match(/[^*]\*{0,2}/gu) ?? [];

/** 食 and 食* → 食. */
const withoutStars = (glyph: string) => glyph.replace(/\*+$/, "");

/**
 * The glyph a variant is drawn like, when it is one of `glyphs`: 食* → 食. Any
 * other glyph is its own, also 揺*, whose original isn't a glyph.
 */
export const toOriginalGlyph = (glyph: string, glyphs: Set<string>) => {
  const original = withoutStars(glyph);
  return glyphs.has(original) ? original : glyph;
};

/**
 * The file with a glyph and its variants (食 食*) finding the same kanji: all
 * that any of them finds. A variant whose original isn't a glyph of its own
 * (揺*) stays as it is.
 */
const mergeVariantRows = (file: GlyphSearchFile): GlyphSearchFile => {
  const families = new Map<string, GlyphSearchFile>();
  for (const row of file) {
    const original = withoutStars(row[0]);
    families.set(original, [...(families.get(original) ?? []), row]);
  }
  return file.map((row) => {
    const [glyph, type, strokes] = row;
    const family = families.get(withoutStars(glyph)) ?? [];
    if (family.length < 2) return row;

    // A kanji finds itself, so its variants find it too.
    const direct = new Set(
      family.flatMap(([member, memberType, , inDirect]) => [
        ...(memberType === "kanji" ? member : ""),
        ...inDirect,
      ])
    );
    const deeper = new Set(
      family.flatMap(([, , , , inDeeper]) => [...inDeeper])
    );
    return [
      glyph,
      type,
      strokes,
      [...direct].filter((kanji) => kanji !== glyph).join(""),
      [...deeper].filter((kanji) => !direct.has(kanji)).join(""),
    ];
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
  indexesMerged: toIndexes(mergeVariantRows(file)),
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
  { counts, countsMerged }: Pick<GlyphDrawerEntry, "counts" | "countsMerged">,
  { directPartsOnly, mergeVariants }: GlyphSearchOptions
) => {
  const { all, directOnly } = mergeVariants ? countsMerged : counts;
  return directPartsOnly ? directOnly : all;
};

/** The drawer's glyphs, in the file's order: in most kanji first. */
export const toGlyphDrawer = (
  file: GlyphSearchFile,
  soundParts: Record<string, unknown>
): GlyphDrawerEntry[] => {
  const merged = mergeVariantRows(file);
  return file.map((row, index) => {
    const [glyph, type, strokes] = row;
    return {
      glyph,
      type,
      strokes,
      counts: toCounts(row),
      countsMerged: toCounts(merged[index]),
      isSoundHint: glyph in soundParts,
    };
  });
};
