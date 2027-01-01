import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_SETTINGS, SETTINGS_KEY, soundOf } from "./constants";
import type { ProductionPracticeSettings } from "./types";

/** The settings both writing games save together, practice and mastery. */
export const useWritingSettings = () => {
  const [settings, setSetting] = useLocalStorage<ProductionPracticeSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS
  );
  return { settings, sound: soundOf(settings), setSetting };
};
