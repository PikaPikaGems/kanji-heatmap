import {
  GLYPH_TYPE_ARR,
  type GlyphDrawerEntry,
  type GlyphType,
} from "@/lib/glyph-search";
import type { PartGroup } from "../RadicalScreen/PartGroups";
import { groupByKanjiCount, ungrouped } from "../RadicalScreen/group-parts";

export type GlyphGroupBy = "kanji-count" | "type" | "none";

/** How the drawer lists the glyphs. It never changes the search results. */
export type GlyphListSettings = {
  groupBy: GlyphGroupBy;
  types: GlyphType[];
};

export const DEFAULT_GLYPH_LIST_SETTINGS: GlyphListSettings = {
  groupBy: "kanji-count",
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
    label: "Single Strokes",
    description: "One-stroke pieces that aren't kanji or radicals",
    examples: ["㇆", "乚", "㇏"],
  },
  kanji: {
    label: "Kanji",
    description: "Kanji that also appear inside other kanji",
    examples: ["口", "木", "日"],
  },
};

type CountedGlyph = {
  part: string;
  type: GlyphType;
  matches: number;
  strokes: number;
};

/** The glyphs the search can find, with how many kanji each finds. */
export const countGlyphs = (
  drawer: GlyphDrawerEntry[],
  directPartsOnly: boolean
): CountedGlyph[] =>
  drawer
    .map(({ glyph, type, strokes, matches, directMatches }) => ({
      part: glyph,
      type,
      strokes,
      matches: directPartsOnly ? directMatches : matches,
    }))
    .filter(({ matches }) => matches > 0)
    .sort((a, b) => b.matches - a.matches);

export const countByType = (glyphs: CountedGlyph[]) =>
  Object.fromEntries(
    GLYPH_TYPE_ARR.map((type) => [
      type,
      glyphs.filter((glyph) => glyph.type === type).length,
    ])
  ) as Record<GlyphType, number>;

const groupByType = (glyphs: CountedGlyph[]): PartGroup[] =>
  GLYPH_TYPE_ARR.map((type) => ({
    id: type,
    label: GLYPH_TYPE_INFO[type].label,
    description: GLYPH_TYPE_INFO[type].description,
    parts: glyphs
      .filter((glyph) => glyph.type === type)
      .map(({ part }) => part),
  })).filter(({ parts }) => parts.length > 0);

export const groupGlyphs = (
  glyphs: CountedGlyph[],
  { groupBy, types }: GlyphListSettings
): PartGroup[] => {
  const included = glyphs.filter(({ type }) => types.includes(type));
  if (groupBy === "type") return groupByType(included);
  if (groupBy === "none") return ungrouped(included);
  return groupByKanjiCount(included);
};
