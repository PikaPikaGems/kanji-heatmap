import type { GlyphGraphShowKey } from "kanji-glyph-graph/dom";
import { Switch } from "@/components/ui/switch";
import { useGlyphGraphShow } from "@/hooks/use-glyph-graph-show";

const SHOW: [GlyphGraphShowKey, string][] = [
  ["partKeyword", "Names"],
  ["partCharacter", "Characters"],
  ["svgStrokeOrder", "Stroke numbers"],
  ["strokeOrderRange", "Stroke ranges"],
  ["wrapIndicator", "Wraps"],
];

/**
 * Switches for what each part of the parts graph shows: in the graph's cog
 * and in User Preferences → Kanji Glyph Graph.
 */
export const GlyphGraphShowFields = () => {
  const [show, setShow] = useGlyphGraphShow();

  return (
    <div className="flex flex-col gap-3 text-left">
      {SHOW.map(([key, text]) => (
        <label
          key={key}
          className="flex items-center gap-2 text-xs font-bold cursor-pointer select-none"
        >
          <Switch
            checked={show[key]}
            onCheckedChange={(on) => setShow(key, on)}
          />
          {text}
        </label>
      ))}
    </div>
  );
};
