import { FrequencyBadgeFace } from "@/components/common/freq/FrequencyBadgeFace";
import { NetflixIcon } from "@/components/icons/FreqSourceIcons";
import {
  useFreqBadgeStyle,
  type FreqBadgeStyle,
} from "@/hooks/use-freq-badge-style";
import { PreferenceChoiceCard } from "@/components/common/PreferenceChoiceCard";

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
        {STYLE_CHOICES.map(({ style, name }) => (
          <PreferenceChoiceCard
            key={style}
            name={name}
            selected={current === style}
            onSelect={() => setStyle(style)}
          >
            <FrequencyBadgeFace
              variant={style}
              icon={<NetflixIcon />}
              rank={33}
            />
          </PreferenceChoiceCard>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Shown in the kanji details reference card.
      </p>
    </div>
  );
};
