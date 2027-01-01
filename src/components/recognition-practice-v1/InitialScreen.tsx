import {
  PracticeInitialScreen,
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
import { ReadingSoundOptions } from "./ReadingSoundOptions";
import { useReadingSettings } from "./use-reading-settings";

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
  const { settings, sound, setSetting } = useReadingSettings();
  const { deck, loading, canStart } = usePracticeDeck(settings, deckWords);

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
      sessionOptions={<ReadingSoundOptions />}
      sessionTip={<SpeakKeysTip when="after you answer" what="word" />}
    />
  );
};
