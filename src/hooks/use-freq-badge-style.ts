import { useCallback } from "react";
import { notifyStorage } from "@/lib/storage";
import { useStorageValue } from "./use-storage-value";

const LOCAL_STORAGE_FREQ_BADGE_STYLE_KEY = "freq-badge-style";

export const FREQ_BADGE_STYLES = [
  "split",
  "tinted",
  "underline",
  "flat",
] as const;
export type FreqBadgeStyle = (typeof FREQ_BADGE_STYLES)[number];

const readFreqBadgeStyle = (): FreqBadgeStyle => {
  const stored = localStorage.getItem(LOCAL_STORAGE_FREQ_BADGE_STYLE_KEY);
  return FREQ_BADGE_STYLES.find((style) => style === stored) ?? "split";
};

/**
 * User Preferences → Presentation → "Frequency Badges": how the kanji
 * details' frequency badges look ("split" by default). Stays in sync across
 * hook instances and tabs via useStorageValue.
 */
export const useFreqBadgeStyle = () => {
  const style = useStorageValue(
    readFreqBadgeStyle,
    (key) => key === LOCAL_STORAGE_FREQ_BADGE_STYLE_KEY
  );

  const setStyle = useCallback((next: FreqBadgeStyle) => {
    localStorage.setItem(LOCAL_STORAGE_FREQ_BADGE_STYLE_KEY, next);
    notifyStorage(LOCAL_STORAGE_FREQ_BADGE_STYLE_KEY);
  }, []);

  return [style, setStyle] as [FreqBadgeStyle, (next: FreqBadgeStyle) => void];
};
