import { useGlyphSettings } from "@/hooks/use-glyph-settings";
import { useGlyphDrawer } from "@/kanji-worker/kanji-worker-hooks";
import { toOriginalGlyph } from "@/lib/glyph-search";
import { countGlyphs } from "@/lib/glyph-settings";
import { PartGroups } from "../RadicalScreen/PartGroups";
import { StickyPill } from "../RadicalScreen/StickyPill";
import { GlyphSettings } from "./GlyphSettings";
import { groupGlyphs } from "./group-glyphs";

/** The glyph drawer: every part in our own breakdown of the kanji. */
export const GlyphScreenContent = ({
  value,
  setValue,
}: {
  value: Set<string>;
  setValue: (_: Set<string>) => void;
}) => {
  const [settings] = useGlyphSettings();
  const { data: drawer } = useGlyphDrawer();
  if (drawer == null) return null;

  const {
    directPartsOnly,
    mergeVariants,
    minKanji,
    showInnerGlyphs,
    groupBy,
    showSoundHints,
    types,
  } = settings;
  const glyphs = new Set(drawer.map(({ glyph }) => glyph));
  // With variants merged, a picked 食* is shown as 食, the one still listed.
  const shownValue = mergeVariants
    ? new Set([...value].map((glyph) => toOriginalGlyph(glyph, glyphs)))
    : value;
  const soundHints = drawer.filter(({ isSoundHint }) => isSoundHint);
  return (
    <>
      <StickyPill>
        <GlyphSettings />
      </StickyPill>
      <PartGroups
        key={[
          directPartsOnly,
          mergeVariants,
          minKanji,
          showInnerGlyphs,
          groupBy,
          ...types,
        ].join()}
        groups={groupGlyphs(countGlyphs(drawer, settings), settings)}
        soundHints={
          showSoundHints
            ? new Set(soundHints.map(({ glyph }) => glyph))
            : undefined
        }
        value={shownValue}
        setValue={setValue}
      />
    </>
  );
};
