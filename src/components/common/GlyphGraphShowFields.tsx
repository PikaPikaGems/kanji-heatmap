import type { GlyphGraphShowKey } from "kanji-glyph-graph/dom";
import { FlagSwitch } from "@/components/common/FlagSwitch";
import { InfoTip } from "@/components/common/InfoTip";
import { useGlyphGraphShow } from "@/hooks/use-glyph-graph-show";

const SHOW: { key: GlyphGraphShowKey; label: string; tip: string }[] = [
  {
    key: "partKeyword",
    label: "Part keywords",
    tip: "The English keyword of each part, e.g. “ball” for 玉.",
  },
  {
    key: "partCharacter",
    label: "Part characters",
    tip: "Each part as a typed character, next to its keyword.",
  },
  {
    key: "svgStrokeOrder",
    label: "Stroke order on drawings",
    tip: "Small numbers on the drawings, showing the order the strokes are written in.",
  },
  {
    key: "strokeOrderRange",
    label: "Stroke range of each part (#3–7)",
    tip: "Which of the kanji’s strokes make up each part, e.g. #3–7 for the 3rd to the 7th stroke.",
  },
  {
    key: "wrapIndicator",
    label: "Mark wrap-around parts (*)",
    tip: "Marks a part that wraps around the next one with *, e.g. 囗 around 玉 in 国. Only shows in the Type I breakdown: Type II never has parts that wrap.",
  },
];

/**
 * Switches for what each part of the parts graph shows, each with a tip: in
 * the graph's cog and in User Preferences → Kanji Parts Breakdown.
 * `wrapsDisabled`: the graph shows Type II, where no part wraps.
 */
export const GlyphGraphShowFields = ({
  wrapsDisabled = false,
}: {
  wrapsDisabled?: boolean;
}) => {
  const [show, setShow] = useGlyphGraphShow();

  return (
    <div className="flex flex-col gap-3 text-left">
      {SHOW.map(({ key, label, tip }) => (
        <div key={key} className="flex items-center gap-1.5">
          <FlagSwitch
            label={label}
            checked={show[key]}
            disabled={key === "wrapIndicator" && wrapsDisabled}
            onCheckedChange={(on) => setShow(key, on)}
          />
          <InfoTip title={label}>{tip}</InfoTip>
        </div>
      ))}
    </div>
  );
};
