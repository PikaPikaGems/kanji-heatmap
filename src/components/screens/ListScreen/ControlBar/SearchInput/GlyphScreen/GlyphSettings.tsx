import { Settings2 } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  GlyphSettingsFields,
  GlyphSettingsHeading,
} from "@/components/dependent/site-wide/GlyphSettingsFields";
import { useGlyphSettings } from "@/hooks/use-glyph-settings";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { GLYPH_TYPE_ARR } from "@/lib/glyph-search";
import type { GlyphSettings as GlyphSettingsValues } from "@/lib/glyph-settings";
import { cn } from "@/lib/utils";

/**
 * What is on now: "All glyph types", or "3 of 5 glyph types (+2)", where +2 is
 * how many other settings change which glyphs are listed or what they find.
 */
const settingsSummary = ({
  types,
  directPartsOnly,
  mergeVariants,
  minKanji,
  showInnerGlyphs,
}: GlyphSettingsValues) => {
  const total = GLYPH_TYPE_ARR.length;
  const shown =
    types.length === total
      ? "All glyph types"
      : `${types.length} of ${total} glyph types`;
  const others = [
    directPartsOnly,
    mergeVariants,
    minKanji > 1,
    showInnerGlyphs,
  ].filter(Boolean).length;
  return others > 0 ? `${shown} (+${others})` : shown;
};

/** One line saying what the glyph drawer shows; it opens every setting. */
export const GlyphSettings = () => {
  const [settings] = useGlyphSettings();
  return (
    <GenericPopover
      modal
      focusOnOpen={false}
      contentClassName="w-[min(100vw-2rem,24rem)] p-0"
      trigger={
        <button
          type="button"
          className={cn(cnDottedUnderlineTrigger, "text-xs font-bold")}
        >
          <Settings2 size={15} className="shrink-0" />
          <span className="sr-only">Glyph settings: </span>
          {settingsSummary(settings)}
        </button>
      }
      content={
        <div className="px-3 pt-5 pb-3 text-left" data-vaul-no-drag>
          <GlyphSettingsHeading>Glyph Settings</GlyphSettingsHeading>
          <GlyphSettingsFields />
        </div>
      }
    />
  );
};
