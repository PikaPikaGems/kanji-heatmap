/**
 * Our own parts breakdown (`public/json/v2/glyph_search.json`), for the
 * "Glyphs ♥️" search. jp-misc-data builds it (scripts/glyph-search.mjs) and
 * decides each glyph's type.
 */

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

export type GlyphDrawerEntry = {
  glyph: string;
  type: GlyphType;
  strokes: number;
  /** How many kanji the search finds: at any depth, and with direct parts only. */
  matches: number;
  directMatches: number;
  /** It hints at the reading of kanji that have it (青: 晴 清). */
  isSoundHint: boolean;
};

type PartsOfKanji = Record<string, Set<string>>;

export type GlyphSearch = {
  file: GlyphSearchFile;
  /** Kanji → the glyphs that find it. A kanji always finds itself. */
  searchIndex: PartsOfKanji;
  directSearchIndex: PartsOfKanji;
};

/**
 * The glyphs in a search text. A glyph is one character, plus the stars of a
 * form we name ourselves: 口戈*𧘇** is 口, 戈* and 𧘇**.
 */
export const splitGlyphs = (text: string): string[] =>
  text.match(/[^*]\*{0,2}/gu) ?? [];

export const prepareGlyphSearch = (file: GlyphSearchFile): GlyphSearch => {
  const searchIndex: PartsOfKanji = {};
  const directSearchIndex: PartsOfKanji = {};
  const add = (index: PartsOfKanji, kanji: string, glyph: string) =>
    (index[kanji] ??= new Set()).add(glyph);

  for (const [glyph, , , direct, deeper] of file) {
    // The glyph whole, not its characters: 食* must not find 食.
    for (const kanji of [glyph, ...direct]) {
      add(searchIndex, kanji, glyph);
      add(directSearchIndex, kanji, glyph);
    }
    for (const kanji of deeper) add(searchIndex, kanji, glyph);
  }
  return { file, searchIndex, directSearchIndex };
};

/** The drawer's glyphs, in the file's order: in most kanji first. */
export const toGlyphDrawer = (
  file: GlyphSearchFile,
  soundParts: Record<string, unknown>
): GlyphDrawerEntry[] =>
  file.map(([glyph, type, strokes, direct, deeper]) => {
    const own = type === "kanji" ? 1 : 0;
    const inDirect = [...direct].length;
    return {
      glyph,
      type,
      strokes,
      matches: inDirect + [...deeper].length + own,
      // 0 for a glyph no kanji splits into: the drawer leaves it out.
      directMatches: inDirect === 0 ? 0 : inDirect + own,
      isSoundHint: glyph in soundParts,
    };
  });
