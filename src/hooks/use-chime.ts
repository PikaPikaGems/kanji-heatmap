import { CHIME_KEY, readChimeId, type ChimeId } from "@/lib/correct-chime";
import { notifyStorage } from "@/lib/storage";
import { useStorageValue } from "./use-storage-value";

/** User Preferences → Audio Feedback: the games' chime, kept on this device. */
export const useChime = (): [ChimeId, (next: ChimeId) => void] => {
  const chime = useStorageValue(readChimeId, (key) => key === CHIME_KEY);

  const setChime = (next: ChimeId) => {
    localStorage.setItem(CHIME_KEY, next);
    notifyStorage(CHIME_KEY);
  };

  return [chime, setChime];
};
