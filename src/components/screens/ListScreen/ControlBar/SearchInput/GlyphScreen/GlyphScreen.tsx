import { useGlyphSettings } from "@/hooks/use-glyph-settings";
import { useGlyphDrawer } from "@/kanji-worker/kanji-worker-hooks";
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
    variantsMatchOriginal,
    minKanji,
    groupBy,
    showSoundHints,
    types,
  } = settings;
  const soundHints = drawer.filter(({ isSoundHint }) => isSoundHint);
  return (
    <>
      <StickyPill>
        <GlyphSettings />
      </StickyPill>
      <PartGroups
        key={[
          directPartsOnly,
          variantsMatchOriginal,
          minKanji,
          groupBy,
          ...types,
        ].join()}
        groups={groupGlyphs(countGlyphs(drawer, settings), settings)}
        soundHints={
          showSoundHints
            ? new Set(soundHints.map(({ glyph }) => glyph))
            : undefined
        }
        value={value}
        setValue={setValue}
      />
    </>
  );
};
