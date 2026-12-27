import { notifyStorage } from "@/lib/storage";
import { useStorageValue } from "./use-storage-value";

const SPEAK_ON_WORD_OPEN_KEY = "speak-on-word-open";

export const readSpeakOnWordOpen = () =>
  localStorage.getItem(SPEAK_ON_WORD_OPEN_KEY) === "on";

/**
 * User Preferences → Audio Feedback → "Say a word aloud when you open it":
 * whether opening a word's vocab popover also speaks the word (off by
 * default). Stays in sync across hook instances and tabs.
 */
export const useSpeakOnWordOpen = (): [boolean, (next: boolean) => void] => {
  const speaks = useStorageValue(
    readSpeakOnWordOpen,
    (key) => key === SPEAK_ON_WORD_OPEN_KEY
  );

  const setSpeaks = (next: boolean) => {
    localStorage.setItem(SPEAK_ON_WORD_OPEN_KEY, next ? "on" : "off");
    notifyStorage(SPEAK_ON_WORD_OPEN_KEY);
  };

  return [speaks, setSpeaks];
};
