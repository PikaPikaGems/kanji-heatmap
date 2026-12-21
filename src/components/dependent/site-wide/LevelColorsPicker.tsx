import { PreferenceChoiceCard } from "@/components/common/PreferenceChoiceCard";
import { useLevelColorScheme } from "@/hooks/use-level-color-scheme";
import { JLPTOptions } from "@/lib/jlpt";
import { JOUYOU_GRADE_ARR, JouyouGradeListItems } from "@/lib/jouyou-grade";
import type { LevelColorScheme } from "@/lib/settings/level-color-scheme";
import { cn } from "@/lib/utils";

const SCHEME_CHOICES: { scheme: LevelColorScheme; name: string }[] = [
  { scheme: "classic", name: "Classic" },
  { scheme: "modern", name: "Modern" },
  { scheme: "color-blind", name: "Color-blind Safe" },
];

// The levels each card shows, without "Not in JLPT / Jouyou" (gray in every
// set).
const JLPT_SWATCHES = JLPTOptions.filter(({ value }) => value !== "none");
const GRADE_SWATCHES = JOUYOU_GRADE_ARR.filter((grade) => grade !== -1).map(
  (grade) => JouyouGradeListItems[grade]
);

const SwatchRow = ({ items }: { items: { cn: string; label: string }[] }) => (
  <span className="flex gap-[3px]">
    {items.map(({ cn: colorCn, label }) => (
      <span key={label} className={cn("block rounded-[3px] size-3", colorCn)} />
    ))}
  </span>
);

/**
 * User Preferences → Presentation → Level Colors: one card per color set,
 * each showing its JLPT levels (top) and Jouyou grades (bottom).
 */
export const LevelColorsPicker = () => {
  const [current, setScheme] = useLevelColorScheme();

  return (
    <div className="mb-4 text-left">
      <span className="block mb-2 text-sm font-semibold">Level Colors</span>
      <div className="grid grid-cols-3 gap-2">
        {SCHEME_CHOICES.map(({ scheme, name }) => (
          <PreferenceChoiceCard
            key={scheme}
            name={name}
            selected={current === scheme}
            onSelect={() => setScheme(scheme)}
          >
            {/* The card's own set, whichever one is picked. */}
            <span
              data-level-colors={scheme}
              aria-hidden
              className="flex flex-col items-center gap-[3px]"
            >
              <SwatchRow items={JLPT_SWATCHES} />
              <SwatchRow items={GRADE_SWATCHES} />
            </span>
          </PreferenceChoiceCard>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        For JLPT levels, Jouyou grades and word tags.
      </p>
    </div>
  );
};
