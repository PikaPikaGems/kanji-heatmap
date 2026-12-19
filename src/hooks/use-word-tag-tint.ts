import { useCallback } from "react";
import { notifyStorage } from "@/lib/storage";
import { useStorageValue } from "./use-storage-value";

const LOCAL_STORAGE_WORD_TAG_TINT_KEY = "word-tag-tint";

const readWordTagTint = () =>
  localStorage.getItem(LOCAL_STORAGE_WORD_TAG_TINT_KEY) === "on";

/**
 * User Preferences → Presentation → "Color-tint word tags": whether leveled
 * word tags get a border and background in their level color (off by
 * default). Stays in sync across hook instances and tabs via useStorageValue.
 */
export const useWordTagTint = () => {
  const tinted = useStorageValue(
    readWordTagTint,
    (key) => key === LOCAL_STORAGE_WORD_TAG_TINT_KEY
  );

  const setTinted = useCallback((next: boolean) => {
    localStorage.setItem(LOCAL_STORAGE_WORD_TAG_TINT_KEY, next ? "on" : "off");
    notifyStorage(LOCAL_STORAGE_WORD_TAG_TINT_KEY);
  }, []);

  return [tinted, setTinted] as [boolean, (next: boolean) => void];
};
