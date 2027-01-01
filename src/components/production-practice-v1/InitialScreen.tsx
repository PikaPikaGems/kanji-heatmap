import {
  PracticeInitialScreen,
  sessionSummary,
  usePracticeDeck,
} from "@/components/shared-practice";
import { productionPracticePageMeta } from "@/lib/pages/practice-pages";
import { WritingSoundOptions } from "./WritingSoundOptions";
import { useWritingSettings } from "./use-writing-settings";
import {
  useRunStart,
  type StartRun,
} from "@/components/shared-practice/use-run-start";

export const InitialScreen = ({ onStart }: { onStart: StartRun }) => {
  const { settings, sound, setSetting } = useWritingSettings();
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
      sessionSummary={sessionSummary(sound, [
        settings.hearPronunciationOnLoad && "Read aloud",
        settings.randomizeOrder && "Random order",
      ])}
      deckSize={deck.length}
      loading={loading}
      canStart={canStart}
      onStart={start}
      resume={resume}
      sessionOptions={<WritingSoundOptions />}
    />
  );
};
