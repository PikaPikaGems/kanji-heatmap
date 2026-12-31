import { Stroke } from "@/lib/stroke-types";

// Minimal surface of the global `window.KanjiCanvas` object that we drive
// directly. KanjiCanvas.recognize() is hard-wired to a real <canvas> element,
// so instead we feed our DrawingPad strokes straight into its (DOM-free)
// recognition pipeline: momentNormalize -> extractFeatures -> coarse -> fine.
type KanjiCanvasGlobal = {
  /** `[character, stroke count, pattern]` each. */
  refPatterns: [string, number, unknown][];
  momentNormalize: (id: string) => unknown;
  extractFeatures: (normalized: unknown, interval: number) => unknown;
  coarseClassification: (features: unknown) => unknown;
  fineClassification: (features: unknown, candidates: unknown) => string;
  [key: string]: unknown;
};

// Arbitrary key; the pipeline reads strokes from `recordedPattern_<id>`.
const RECOGNIZER_ID = "kanji-heatmap-handwriting-alt";

let kanjiCanvasPromise: Promise<KanjiCanvasGlobal> | null = null;

const loadScript = (src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(el);
  });

// Lazily load the recognition engine + reference patterns the first time the
// user recognizes a kanji. ref-patterns.js lives in public/js/ (not bundled)
// so Rollup never sees it; kanji-canvas.js is small enough to bundle normally.
const loadKanjiCanvas = (): Promise<KanjiCanvasGlobal> => {
  if (kanjiCanvasPromise == null) {
    kanjiCanvasPromise = (async () => {
      await import("kanjicanvas/docs/resources/javascript/kanji-canvas.js");
      await loadScript("/js/ref-patterns.js");

      const kanjiCanvas = (
        window as unknown as { KanjiCanvas?: KanjiCanvasGlobal }
      ).KanjiCanvas;

      if (kanjiCanvas == null) {
        throw new Error("KanjiCanvas failed to load");
      }

      return kanjiCanvas;
    })().catch((error) => {
      // Allow a later warmup/recognize attempt to retry after a failed load.
      kanjiCanvasPromise = null;
      throw error;
    });
  }

  return kanjiCanvasPromise;
};

/** Preload the engine + reference patterns so the first recognize call is fast. */
export const warmupKanjiCanvas = (): Promise<void> =>
  loadKanjiCanvas().then(() => undefined);

/** Whether there is a reference pattern for this kanji (about 240 of ours have none). */
export const isKnownToKanjiCanvas = async (): Promise<
  (char: string) => boolean
> => {
  const { refPatterns } = await loadKanjiCanvas();
  return (char) => refPatterns.some(([known]) => known === char);
};

// Recognize a kanji from drawn strokes entirely on-device (no API call).
// Returns the best candidate kanji, most likely first.
export const recognizeKanji = async (strokes: Stroke[]): Promise<string[]> => {
  if (strokes.length === 0) {
    return [];
  }

  const kanjiCanvas = await loadKanjiCanvas();

  kanjiCanvas[`recordedPattern_${RECOGNIZER_ID}`] = strokes;
  const normalized = kanjiCanvas.momentNormalize(RECOGNIZER_ID);
  const features = kanjiCanvas.extractFeatures(normalized, 20);
  const candidates = kanjiCanvas.coarseClassification(features);

  // fineClassification returns up to 10 candidates joined by whitespace,
  // e.g. "時  持  待".
  const result = kanjiCanvas.fineClassification(features, candidates);
  return result.split(/\s+/).filter(Boolean);
};
