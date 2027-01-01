import type { CardType } from "engine-contract";
import { ReadingSoundOptions } from "@/components/recognition-practice-v1/ReadingSoundOptions";
import { useReadingSettings } from "@/components/recognition-practice-v1/use-reading-settings";
import { WritingSoundOptions } from "@/components/production-practice-v1/WritingSoundOptions";
import { useWritingSettings } from "@/components/production-practice-v1/use-writing-settings";
import {
  SessionOptions,
  SpeakKeysTip,
  sessionSummary,
} from "@/components/shared-practice";

const SharedNote = ({ games }: { games: string }) => (
  <p className="text-xs text-muted-foreground">Shared with {games}.</p>
);

const ReadingSessionOptions = () => {
  const { sound } = useReadingSettings();
  return (
    <SessionOptions summary={sessionSummary(sound, [])}>
      <ReadingSoundOptions />
      <SpeakKeysTip when="after you answer" what="word" />
      <SharedNote games="the Reading Practice games" />
    </SessionOptions>
  );
};

const WritingSessionOptions = () => {
  const { settings, sound } = useWritingSettings();
  return (
    <SessionOptions
      summary={sessionSummary(sound, [
        settings.hearPronunciationOnLoad && "Read aloud",
      ])}
    >
      <WritingSoundOptions />
      <SharedNote games="Writing Practice" />
    </SessionOptions>
  );
};

/**
 * A mastery game's session options: the practice games' saved settings that
 * apply to reviews. Filters and random order or font don't: the cards due
 * decide the round.
 */
export const MasterySessionOptions = ({ cardType }: { cardType: CardType }) =>
  cardType === "writing" ? (
    <WritingSessionOptions />
  ) : (
    <ReadingSessionOptions />
  );
