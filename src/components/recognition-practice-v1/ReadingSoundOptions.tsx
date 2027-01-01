import { SoundAfterAnswering } from "@/components/shared-practice/SoundAfterAnswering";
import { useReadingSettings } from "./use-reading-settings";

/** The reading games' sound options, shared by practice and mastery. */
export const ReadingSoundOptions = () => {
  const { sound, setSetting } = useReadingSettings();
  return (
    <SoundAfterAnswering
      sound={sound}
      onChange={(next) => setSetting("sound", next)}
    />
  );
};
