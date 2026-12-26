import { useGlyphSettings } from "@/hooks/use-glyph-settings";
import { useGlyphDrawer } from "@/kanji-worker/kanji-worker-hooks";
import { countGlyphs } from "@/lib/glyph-settings";
import { PartGroups } from "../RadicalScreen/PartGroups";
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

  const { directPartsOnly, minKanji, groupBy, showSoundHints, types } =
    settings;
  const soundHints = drawer.filter(({ isSoundHint }) => isSoundHint);
  return (
    <>
      {/* pr-12 keeps the line clear of the drawer's close button. */}
      <div className="w-full pt-1 pb-2 pl-1 pr-12 text-left">
        <GlyphSettings />
      </div>
      <PartGroups
        key={[directPartsOnly, minKanji, groupBy, ...types].join()}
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
