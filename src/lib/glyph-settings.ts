import {
  GLYPH_TYPE_ARR,
  type GlyphDrawerEntry,
  type GlyphType,
} from "@/lib/glyph-search";

export type GlyphGroupBy = "type" | "kanji-count" | "none";

export type GlyphSettings = {
  /** Only finds kanji that split into the glyph, not ones with it deeper. */
  directPartsOnly: boolean;
  /** Leaves out glyphs only one kanji has; never changes the search results. */
  hideSingleUse: boolean;
  /** How the drawer lists the glyphs; never changes the search results. */
  groupBy: GlyphGroupBy;
  types: GlyphType[];
};

export const DEFAULT_GLYPH_SETTINGS: GlyphSettings = {
  directPartsOnly: false,
  hideSingleUse: false,
  groupBy: "type",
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

/** How many kanji have the glyph; a kanji doesn't count as having itself. */
const countUses = ({ type, matches }: CountedGlyph) =>
  type === "kanji" ? matches - 1 : matches;

/** The glyphs the drawer can list, with how many kanji each finds. */
export const countGlyphs = (
  drawer: GlyphDrawerEntry[],
  {
    directPartsOnly,
    hideSingleUse,
  }: Pick<GlyphSettings, "directPartsOnly" | "hideSingleUse">
): CountedGlyph[] =>
  drawer
    .map(({ glyph, type, strokes, matches, directMatches }) => ({
      part: glyph,
      type,
      strokes,
      matches: directPartsOnly ? directMatches : matches,
    }))
    .filter(({ matches }) => matches > 0)
    .filter((glyph) => !hideSingleUse || countUses(glyph) > 1)
    .sort((a, b) => b.matches - a.matches);

export const countByType = (glyphs: CountedGlyph[]) =>
  Object.fromEntries(
    GLYPH_TYPE_ARR.map((type) => [
      type,
      glyphs.filter((glyph) => glyph.type === type).length,
    ])
  ) as Record<GlyphType, number>;
