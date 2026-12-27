import { Volume2 } from "@/components/icons";
import { PreferenceChoiceCard } from "@/components/common/PreferenceChoiceCard";
import { useChime } from "@/hooks/use-chime";
import { CHIMES, playCorrectChime } from "@/lib/correct-chime";

/** User Preferences → Audio Feedback → Chime: a tap picks one and plays it. */
export const ChimePicker = () => {
  const [current, setChime] = useChime();

  return (
    <div className="mb-4 text-left">
      <span className="block mb-2 text-sm font-semibold">Chime</span>
      <div className="grid grid-cols-3 gap-2">
        {CHIMES.map(({ id, name }) => (
          <PreferenceChoiceCard
            key={id}
            name={name}
            selected={current === id}
            onSelect={() => {
              setChime(id);
              playCorrectChime();
            }}
          >
            <Volume2 aria-hidden className="size-5" />
          </PreferenceChoiceCard>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Plays after a correct answer in practice games, when their sound is set
        to Chime. Tap one to hear it.
      </p>
    </div>
  );
};
