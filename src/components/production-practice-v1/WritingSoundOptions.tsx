import { SoundAfterAnswering, ToggleRow } from "@/components/shared-practice";
import { useWritingSettings } from "./use-writing-settings";

/** The writing games' sound options, shared by practice and mastery. */
export const WritingSoundOptions = () => {
  const { settings, sound, setSetting } = useWritingSettings();
  return (
    <SoundAfterAnswering
      sound={sound}
      onChange={(next) => setSetting("sound", next)}
      childrenSpeak={settings.hearPronunciationOnLoad}
    >
      <ToggleRow
        id="hear-on-load"
        label="Read each word aloud when it appears"
        checked={settings.hearPronunciationOnLoad}
        onChange={(v) => setSetting("hearPronunciationOnLoad", v)}
      />
    </SoundAfterAnswering>
  );
};
