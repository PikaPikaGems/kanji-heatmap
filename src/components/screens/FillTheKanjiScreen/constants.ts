import { FillTheKanjiMode, FillTheKanjiSettings } from "./types";

export const SETTINGS_KEY = "fill-the-kanji-settings";

export const DEFAULT_SETTINGS: FillTheKanjiSettings = {
  setId: "n5",
  batchBySet: {},
  sound: { enabled: true, type: "correct" },
  mode: "listening",
  tileCount: 8,
};

/**
 * The saved mode. Settings saved before modes keep how they played: read
 * aloud on is listening, off is translating; with neither, the default.
 */
export const modeOf = (settings: FillTheKanjiSettings): FillTheKanjiMode => {
  if (settings.mode != null) return settings.mode;
  if (settings.readAloudOnShow === false) return "translating";
  return "listening";
};
