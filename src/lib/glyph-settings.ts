import {
  countMatches,
  GLYPH_TYPE_ARR,
  type GlyphDrawerEntry,
  type GlyphType,
  toOriginalGlyph,
} from "@/lib/glyph-search";

export type GlyphGroupBy = "type" | "kanji-count" | "none";

export type GlyphSettings = {
  /** Only finds kanji that split into the glyph, not ones with it deeper. */
  directPartsOnly: boolean;
  /** A glyph and its variants find the same kanji (食 also 食*'s, and back). */
  mergeVariants: boolean;
  /**
   * Leaves out glyphs found in fewer kanji than this (1 shows all). A kanji
   * counts itself, as in `matches`. Never changes the search results.
   */
  minKanji: 1 | 2 | 3;
  /**
   * Also lists glyphs that no kanji splits into (于: 宇 is 宀 二 亅). They are
   * only names in the parts graph. Never changes the search results.
   */
  showInnerGlyphs: boolean;
  /** How the drawer lists the glyphs; never changes the search results. */
  groupBy: GlyphGroupBy;
  /** Gives sound hints a lime border; never changes the search results. */
  showSoundHints: boolean;
  types: GlyphType[];
};

export const DEFAULT_GLYPH_SETTINGS: GlyphSettings = {
  directPartsOnly: false,
  mergeVariants: false,
  minKanji: 1,
  showInnerGlyphs: false,
  groupBy: "type",
  showSoundHints: false,
  types: [...GLYPH_TYPE_ARR],
};

export const GLYPH_TYPE_INFO: Record<
  GlyphType,
  { label: string; description: string; examples: string[] }
> = {
  radical: {
    label: "Radicals",
    description: "Traditional radicals that aren't kanji by themselves",
    examples: ["氵", "亻", "艹"],
  },
  unofficial: {
    label: "Unofficial Radicals",
    description:
      "Not on the traditional list, but they show up in kanji, like 龶, the top of 青",
    examples: ["龶", "䒑", "ナ"],
  },
  variant: {
    label: "Variants",
    description: "A familiar shape drawn a little differently, marked with *",
    examples: ["食*", "艮*", "夕*"],
  },
  stroke: {
    label: "Other Single Strokes",
    description: "One-stroke pieces that aren't kanji or radicals",
    examples: ["㇆", "乚", "㇏"],
  },
  kanji: {
    label: "Kanji",
    description: "Kanji that also appear inside other kanji",
    examples: ["口", "木", "日"],
  },
};

export type CountedGlyph = {
  part: string;
  type: GlyphType;
  matches: number;
  strokes: number;
};

/**
 * The glyphs the drawer can list, with how many kanji each finds. With variants
 * merged, 食* is left out: 食 finds the same kanji.
 */
export const countGlyphs = (
  drawer: GlyphDrawerEntry[],
  settings: Pick<
    GlyphSettings,
    "directPartsOnly" | "mergeVariants" | "minKanji" | "showInnerGlyphs"
  >
): CountedGlyph[] => {
  const glyphs = new Set(drawer.map(({ glyph }) => glyph));
  return drawer
    .filter(
      ({ glyph }) =>
        !settings.mergeVariants || toOriginalGlyph(glyph, glyphs) === glyph
    )
    .filter(({ counts }) => settings.showInnerGlyphs || counts.directOnly > 0)
    .map((entry) => ({
      part: entry.glyph,
      type: entry.type,
      strokes: entry.strokes,
      matches: countMatches(entry, settings),
    }))
    .filter(({ matches }) => matches >= settings.minKanji)
    .sort((a, b) => b.matches - a.matches);
};

export const countByType = (glyphs: CountedGlyph[]) =>
  Object.fromEntries(
    GLYPH_TYPE_ARR.map((type) => [
      type,
      glyphs.filter((glyph) => glyph.type === type).length,
    ])
  ) as Record<GlyphType, number>;
