import { useLocalStorage } from "@/hooks/use-local-storage";
import { CHIME_SOUND } from "@/components/shared-practice/sound-setting";
import { DEFAULT_SETTINGS, SETTINGS_KEY } from "./constants";
import type { RecognitionPracticeSettings } from "./types";

/** The settings every reading game saves together, practice and mastery. */
export const useReadingSettings = () => {
  const [settings, setSetting] = useLocalStorage<RecognitionPracticeSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS
  );
  return { settings, sound: settings.sound ?? CHIME_SOUND, setSetting };
};
