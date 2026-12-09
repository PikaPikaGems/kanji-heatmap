import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  PracticeInitialScreen,
  SoundAfterAnswering,
  ToggleRow,
  sessionSummary,
  usePracticeDeck,
} from "@/components/shared-practice";
import { productionPracticePageMeta } from "@/lib/pages/practice-pages";
import { DEFAULT_SETTINGS, SETTINGS_KEY, soundOf } from "./constants";
import { ProductionPracticeSettings } from "./types";
import {
  useRunStart,
  type StartRun,
} from "@/components/shared-practice/use-run-start";

export const InitialScreen = ({ onStart }: { onStart: StartRun }) => {
  const [settings, setSetting] = useLocalStorage<ProductionPracticeSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS
  );
  // Writing practice never randomizes fonts (unlike reading / speed katakana).
  // Each card shows the main word with the secondary one next to it.
  const { deck, loading, canStart } = usePracticeDeck(
    { ...settings, randomizeFont: false },
    "main-and-secondary"
  );

  const { start, resume } = useRunStart({
    activityType: "writing_practice",
    filters: settings,
    deck,
    canStart,
    onStart,
  });

  return (
    <PracticeInitialScreen
      heading={productionPracticePageMeta.heading}
      description={productionPracticePageMeta.description}
      filters={settings}
      onFilterChange={setSetting}
      showRandomizeFont={false}
      sessionSummary={sessionSummary(soundOf(settings), [
        settings.hearPronunciationOnLoad && "Read aloud",
        settings.randomizeOrder && "Random order",
      ])}
      deckSize={deck.length}
      loading={loading}
      canStart={canStart}
      onStart={start}
      resume={resume}
      sessionOptions={
        <SoundAfterAnswering
          sound={soundOf(settings)}
          onChange={(sound) => setSetting("sound", sound)}
          childrenSpeak={settings.hearPronunciationOnLoad}
        >
          <ToggleRow
            id="hear-on-load"
            label="Read each word aloud when it appears"
            checked={settings.hearPronunciationOnLoad}
            onChange={(v) => setSetting("hearPronunciationOnLoad", v)}
          />
        </SoundAfterAnswering>
      }
    />
  );
};
