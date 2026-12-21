import {
  LEVEL_COLORS_STORAGE_KEY,
  readLevelColorScheme,
  saveLevelColorScheme,
  type LevelColorScheme,
} from "@/lib/settings/level-color-scheme";
import { useStorageValue } from "./use-storage-value";

/**
 * User Preferences → Presentation → "Level Colors": the picked color set
 * ("classic" by default). Stays in sync across hook instances and tabs via
 * useStorageValue.
 */
export const useLevelColorScheme = () => {
  const scheme = useStorageValue(
    readLevelColorScheme,
    (key) => key === LEVEL_COLORS_STORAGE_KEY
  );

  return [scheme, saveLevelColorScheme] as [
    LevelColorScheme,
    (next: LevelColorScheme) => void,
  ];
};
