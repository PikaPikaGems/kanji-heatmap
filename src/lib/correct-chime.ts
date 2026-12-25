import assetsPaths from "@/lib/assets-paths";

/**
 * The chime after a correct answer, shared by every game.
 *
 * Every chime is a brand-new <audio> element. On iPhone (Safari and the
 * home-screen app) replaying the same element again and again works a few
 * times, then now and then plays nothing mid-round, with no error. A new
 * element each time has no leftover state to trip over. It plays from a copy
 * of the file kept in memory (fetched once, when a game's code loads), so it
 * starts at once, needs no network and works offline. Like before, it plays
 * with the ring/silent switch on silent.
 */

/** Longer than the file (1.8 s), so a played chime has ended by then. */
const SETTLE_MS = 2500;

const FILE_URL = assetsPaths.SPEED_KATAKANA_CORRECT_SOUND;

// Module-level: the file is fetched once, when a game's code loads, and kept
// as an in-memory URL. Until then (or if the fetch fails) chimes use the
// file's own URL. Not in a browser (tests), there is nothing to fetch.
let chimeUrl = FILE_URL;
if (typeof window !== "undefined" && typeof fetch === "function") {
  fetch(FILE_URL)
    .then((response) => (response.ok ? response.blob() : null))
    .then((blob) => {
      if (blob) chimeUrl = URL.createObjectURL(blob);
    })
    .catch(() => {
      // Offline before the first chime: the file's URL still works online.
    });
}

// Elements still playing, so none is garbage-collected mid-chime.
const playing = new Set<HTMLAudioElement>();

const playOnce = () => {
  const audio = new Audio(chimeUrl);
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
    .catch(() => {});
};
