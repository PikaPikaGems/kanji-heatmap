import { FrequencyBadgeFace } from "@/components/common/freq/FrequencyBadgeFace";
import { NetflixIcon } from "@/components/icons/FreqSourceIcons";
import {
  useFreqBadgeStyle,
  type FreqBadgeStyle,
} from "@/hooks/use-freq-badge-style";
import { cn } from "@/lib/utils";

const STYLE_CHOICES: { style: FreqBadgeStyle; name: string }[] = [
  { style: "split", name: "Split" },
  { style: "tinted", name: "Tinted" },
  { style: "underline", name: "Underline" },
  { style: "flat", name: "Flat" },
];

/**
 * User Preferences → Presentation → Frequency Badges: one quiet card per
 * style, each with a sample badge.
 */
export const FreqBadgeStylePicker = () => {
  const [current, setStyle] = useFreqBadgeStyle();

  return (
    <div className="text-left">
      <span className="block mb-2 text-sm font-semibold">Frequency Badges</span>
      <div className="grid grid-cols-4 gap-2">
        {STYLE_CHOICES.map(({ style, name }) => {
          const selected = current === style;
          return (
            <button
              key={style}
              type="button"
              aria-pressed={selected}
              onClick={() => setStyle(style)}
              className={cn(
                "flex flex-col items-center gap-2 px-1 pt-3 pb-2.5 border rounded-2xl transition-colors",
                selected
                  ? "border-muted-foreground bg-foreground/[0.04] text-foreground"
                  : "border-border text-muted-foreground hover:border-muted-foreground"
              )}
            >
              <FrequencyBadgeFace
                variant={style}
                icon={<NetflixIcon />}
                rank={33}
              />
              <span className="text-xs font-medium">{name}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Shown in the kanji details reference card.
      </p>
    </div>
  );
};
