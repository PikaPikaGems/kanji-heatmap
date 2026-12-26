import { GLYPH_TYPE_ARR } from "@/lib/glyph-search";
import {
  GLYPH_TYPE_INFO,
  type CountedGlyph,
  type GlyphSettings,
} from "@/lib/glyph-settings";
import type { PartGroup } from "../RadicalScreen/PartGroups";
import { groupByKanjiCount, ungrouped } from "../RadicalScreen/group-parts";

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
  { groupBy, types }: Pick<GlyphSettings, "groupBy" | "types">
): PartGroup[] => {
  const included = glyphs.filter(({ type }) => types.includes(type));
  if (groupBy === "type") return groupByType(included);
  if (groupBy === "none") return ungrouped(included);
  return groupByKanjiCount(included);
};
