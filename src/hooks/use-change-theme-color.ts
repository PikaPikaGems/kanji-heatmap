import { useCallback } from "react";
import { notifyStorage } from "@/lib/storage";
import { useStorageValue } from "./use-storage-value";

const LOCAL_STORAGE_THEME_COLOR_KEY = "theme-color";

// Only store RGB values (28 = 4×7 grid), in color wheel order: sorted by hue,
// going once around from the default, which must stay first. Put a new color at
// its place on the wheel. People's choice is saved by position, so that shifts
// the saved color of anyone who picked a later one. Avoid colors near the
// bookmark borders (green-500, lime-500), which would hide them.
export const themeColorsRgb = [
  "25, 60, 184", // blue-700 (default)
  "99, 102, 241", // indigo-500
  "9, 4, 251", // #0904FB
  "124, 58, 237", // violet-600
  "168, 85, 247", // violet-500
  "147, 51, 234", // purple-600
  "88, 28, 135", // grape
  "170, 0, 255", // electric violet
  "134, 25, 143", // plum
  "157, 95, 140", // mauve
  "251, 2, 168", // fuchsia-600
  "136, 19, 79", // pink-900
  "236, 72, 153", // pink-500
  "219, 39, 119", // pink-700
  "225, 29, 72", // rose-600
  "220, 38, 38", // red-600
  "240, 84, 84", // coral
  "154, 52, 18", // orange-800
  "234, 88, 12", // orange-600
  "251, 146, 60", // amber-400
  "245, 158, 11", // amber-500
  "22, 101, 52", // forest green
  "20, 184, 166", // teal-500
  "17, 94, 89", // deep teal
  "14, 116, 144", // cyan-700: readable with white text
  "0, 170, 255", // punchier sky
  "12, 74, 110", // deep sea blue
  "59, 130, 246", // blue-500
];

const readThemeColorIndex = () => {
  const stored = Number(localStorage.getItem(LOCAL_STORAGE_THEME_COLOR_KEY));
  if (Number.isNaN(stored)) return 0;
  return Math.min(Math.max(stored, 0), themeColorsRgb.length - 1);
};

const applyThemeColorStyle = (colorIndex: number) => {
  document.documentElement.style.setProperty(
    "--theme-color-selected",
    themeColorsRgb[colorIndex]
  );
};

/**
 * Applies the saved theme color. Called once from main.tsx, before the first
 * render: the color picker only mounts when opened, so it can't do this.
 */
export const startThemeColor = () => {
  applyThemeColorStyle(readThemeColorIndex());
};

/**
 * Reactive current theme-color index + a direct setter. Stays in sync across
 * every hook instance (cycle button, settings grid) via the same
 * storage-event plumbing as useLocalStorageFlag.
 */
export const useCurrentThemeColor = () => {
  const colorIndex = useStorageValue(
    readThemeColorIndex,
    (key) => key === LOCAL_STORAGE_THEME_COLOR_KEY
  );

  const setThemeColor = useCallback((colorIndex: number) => {
    applyThemeColorStyle(colorIndex);
    localStorage.setItem(LOCAL_STORAGE_THEME_COLOR_KEY, colorIndex.toString());
    notifyStorage(LOCAL_STORAGE_THEME_COLOR_KEY);
  }, []);

  return [colorIndex, setThemeColor] as [number, (colorIndex: number) => void];
};

export const useChangeThemeColor = () => {
  const [colorIndex, setThemeColor] = useCurrentThemeColor();

  return useCallback(() => {
    setThemeColor((colorIndex + 1) % themeColorsRgb.length);
  }, [colorIndex, setThemeColor]);
};
