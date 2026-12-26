import { Settings2 } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  GlyphSettingsFields,
  GlyphSettingsHeading,
} from "@/components/dependent/site-wide/GlyphSettingsFields";
import { useGlyphSettings } from "@/hooks/use-glyph-settings";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { GLYPH_TYPE_ARR, type GlyphType } from "@/lib/glyph-search";
import { cn } from "@/lib/utils";

/** What is on now: "All types", or "3 of 5 types · direct parts only". */
const settingsSummary = (types: GlyphType[], directPartsOnly: boolean) => {
  const total = GLYPH_TYPE_ARR.length;
  const typesText =
    types.length === total ? "All types" : `${types.length} of ${total} types`;
  return directPartsOnly ? `${typesText} · direct parts only` : typesText;
};

/** One line saying what the glyph drawer shows; it opens every setting. */
export const GlyphSettings = () => {
  const [{ types, directPartsOnly }] = useGlyphSettings();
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
          {settingsSummary(types, directPartsOnly)}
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
