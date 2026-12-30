import assetsPaths from "@/lib/assets-paths";

/**
 * The chime after a correct answer, shared by every game. Which one plays is
 * picked in User Preferences → Audio Feedback.
 *
 * Every chime is a brand-new <audio> element. On iPhone (Safari and the
 * home-screen app) replaying the same element again and again works a few
 * times, then now and then plays nothing mid-round, with no error. A new
 * element each time has no leftover state to trip over. It plays from a copy
 * of the file kept in memory (fetched once, when a game's code loads or the
 * chime is picked), so it starts at once, needs no network and works offline.
 * Like before, it plays with the ring/silent switch on silent.
 */

/** Every chime, in the order the picker lists them; the first is the default. */
export const CHIMES = [
  { id: "classic", name: "Classic", url: assetsPaths.CORRECT_SOUND },
  { id: "alternate", name: "Alternate", url: assetsPaths.CORRECT_ALT_SOUND },
  { id: "tink", name: "Tink", url: assetsPaths.TINK_SOUND },
] as const;

type Chime = (typeof CHIMES)[number];
export type ChimeId = Chime["id"];

export const CHIME_KEY = "correct-chime";

/** The picked chime; the default when none (or an unknown one) is saved. */
const readChime = (): Chime => {
  const saved = localStorage.getItem(CHIME_KEY);
  return CHIMES.find(({ id }) => id === saved) ?? CHIMES[0];
};

export const readChimeId = (): ChimeId => readChime().id;

/** Longer than the longest file (1.8 s), so a played chime has ended by then. */
const SETTLE_MS = 2500;

// In-memory URLs of the chimes fetched so far. Until a chime is here (or if
// its fetch fails) it plays from the file's own URL.
const loadedUrls = new Map<ChimeId, string>();
const loading = new Set<ChimeId>();

/** Fetches the picked chime into memory, once. */
export const loadCorrectChime = () => {
  // Not in a browser (tests), there is nothing to fetch.
  if (typeof window === "undefined" || typeof fetch !== "function") return;
  const { id, url } = readChime();
  if (loadedUrls.has(id) || loading.has(id)) return;
  loading.add(id);
  fetch(url)
    .then((response) => (response.ok ? response.blob() : null))
    .then((blob) => {
      if (blob) loadedUrls.set(id, URL.createObjectURL(blob));
    })
    .catch((error: unknown) => {
      // Offline before the first chime: the file's URL still works online.
      console.warn("Couldn't load the chime", error);
    })
    .finally(() => loading.delete(id));
};

// Elements still playing, so none is garbage-collected mid-chime.
const playing = new Set<HTMLAudioElement>();

const playOnce = () => {
  const { id, url } = readChime();
  const audio = new Audio(loadedUrls.get(id) ?? url);
  playing.add(audio);
  window.setTimeout(() => playing.delete(audio), SETTLE_MS);
  return audio.play();
};

export const playCorrectChime = () => {
  if (typeof Audio === "undefined") return;
  // Refused (e.g. the element couldn't load): try once more. Still blocked
  // (autoplay rules, no audio device): stay silent.
  playOnce()
    .catch(playOnce)
    .catch((error: unknown) => {
      console.warn("Couldn't play the chime", error);
    });
  // For the next one, if this chime isn't in memory yet.
  loadCorrectChime();
};
