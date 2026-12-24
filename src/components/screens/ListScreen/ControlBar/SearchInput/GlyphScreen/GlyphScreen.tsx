import { useGlyphDrawer } from "@/kanji-worker/kanji-worker-hooks";
import { PartGroups } from "../RadicalScreen/PartGroups";
import { groupByKanjiCount } from "../RadicalScreen/group-parts";

/** The glyph drawer: every part in our own breakdown of the kanji. */
export const GlyphScreenContent = ({
  value,
  setValue,
}: {
  value: Set<string>;
  setValue: (_: Set<string>) => void;
}) => {
  const { data: drawer } = useGlyphDrawer();
  if (drawer == null) return null;

  const parts = drawer.map(({ glyph, matches, strokes }) => ({
    part: glyph,
    matches,
    strokes,
  }));
  return (
    <PartGroups
      groups={groupByKanjiCount(parts)}
      value={value}
      setValue={setValue}
    />
  );
};
