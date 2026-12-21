import { notifyStorage } from "@/lib/storage";

/**
 * The color sets for JLPT levels, Jouyou grades and leveled word tags, picked
 * in User Preferences → Presentation → "Level Colors". Each set's colors live
 * in src/level-colors.css.
 */
export const LEVEL_COLOR_SCHEMES = [
  "classic",
  "modern",
  "color-blind",
] as const;
export type LevelColorScheme = (typeof LEVEL_COLOR_SCHEMES)[number];

export const LEVEL_COLORS_STORAGE_KEY = "level-colors";

export const readLevelColorScheme = (): LevelColorScheme => {
  const stored = localStorage.getItem(LEVEL_COLORS_STORAGE_KEY);
  return LEVEL_COLOR_SCHEMES.find((scheme) => scheme === stored) ?? "classic";
};

/** Saves the set; startLevelColorScheme's listener applies it. */
export const saveLevelColorScheme = (scheme: LevelColorScheme) => {
  localStorage.setItem(LEVEL_COLORS_STORAGE_KEY, scheme);
  notifyStorage(LEVEL_COLORS_STORAGE_KEY);
};

const applyLevelColorScheme = () => {
  document.documentElement.dataset.levelColors = readLevelColorScheme();
};

/**
 * Called once from main.tsx: applies the saved set before the first render,
 * then again whenever it changes, in this tab (saveLevelColorScheme) or
 * another.
 */
export const startLevelColorScheme = () => {
  applyLevelColorScheme();
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === LEVEL_COLORS_STORAGE_KEY) {
      applyLevelColorScheme();
    }
  });
};
