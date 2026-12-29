import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  CHIME_SOUND,
  PracticeInitialScreen,
  SoundAfterAnswering,
  SpeakKeysTip,
  sessionSummary,
  usePracticeDeck,
} from "@/components/shared-practice";
import type { PracticePageMeta } from "@/lib/pages/practice-pages";
import type { DeckWords } from "@/components/shared-practice/use-practice-deck";
import {
  useRunStart,
  type StartRun,
} from "@/components/shared-practice/use-run-start";
import type { PracticeActivityType } from "@/lib/practice/activity";
import type { DeckUnit } from "@/components/shared-practice/types";
import { DEFAULT_SETTINGS, SETTINGS_KEY } from "./constants";
import { RecognitionPracticeSettings } from "./types";

export const InitialScreen = ({
  page,
  deckWords,
  deckUnit,
  activityType,
  onStart,
}: {
  page: PracticePageMeta;
  deckWords: DeckWords;
  deckUnit: DeckUnit;
  activityType: PracticeActivityType;
  onStart: StartRun;
}) => {
  const [settings, setSetting] = useLocalStorage<RecognitionPracticeSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS
  );
  const { deck, loading, canStart } = usePracticeDeck(settings, deckWords);
  const sound = settings.sound ?? CHIME_SOUND;

  const { start, resume } = useRunStart({
    activityType,
    filters: settings,
    deck,
    canStart,
    onStart,
  });

  return (
    <PracticeInitialScreen
      heading={page.heading}
      description={page.description}
      filters={settings}
      onFilterChange={setSetting}
      filterNote={
        deckWords === "extra"
          ? "The JLPT level and grade are of the kanji a word is featured on, not of the word itself."
          : undefined
      }
      deckSize={deck.length}
      deckUnit={deckUnit}
      loading={loading}
      canStart={canStart}
      onStart={start}
      resume={resume}
      sessionSummary={sessionSummary(sound, [
        settings.randomizeOrder && "Random order",
        settings.randomizeFont && "Random font",
      ])}
      sessionOptions={
        <SoundAfterAnswering
          sound={sound}
          onChange={(sound) => setSetting("sound", sound)}
        />
      }
      sessionTip={<SpeakKeysTip when="after you answer" what="word" />}
    />
  );
};
