import { useCallback } from "react";
import { notifyStorage } from "@/lib/storage";
import { useStorageValue } from "./use-storage-value";

const LOCAL_STORAGE_KANJI_HOVER_PREVIEW_KEY = "kanji-hover-preview";

const readKanjiHoverPreview = () =>
  localStorage.getItem(LOCAL_STORAGE_KANJI_HOVER_PREVIEW_KEY) === "on";

/**
 * User Preferences → Kanji Tiles → "Preview kanji on hover": whether a
 * heatmap grid tile shows its kanji card while the pointer rests on it (off
 * by default). Stays in sync across hook instances and tabs via useStorageValue.
 */
export const useKanjiHoverPreview = () => {
  const preview = useStorageValue(
    readKanjiHoverPreview,
    (key) => key === LOCAL_STORAGE_KANJI_HOVER_PREVIEW_KEY
  );

  const setPreview = useCallback((next: boolean) => {
    localStorage.setItem(
      LOCAL_STORAGE_KANJI_HOVER_PREVIEW_KEY,
      next ? "on" : "off"
    );
    notifyStorage(LOCAL_STORAGE_KANJI_HOVER_PREVIEW_KEY);
  }, []);

  return [preview, setPreview] as [boolean, (next: boolean) => void];
};
