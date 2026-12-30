import { FILL_THE_KANJI_SETS } from "@/lib/fill-the-kanji/sets";

export type RequestGroup = "core" | "game" | "vocabulary" | "other";

export type RequestLabel = {
  group: RequestGroup;
  /** What the request was for. Failures of the same name share one row. */
  name: string;
  /** Core files only: the other rows stand for many files. */
  file?: string;
};

/** What each core data file (public/json/v2 and the parts graph) is for. */
const CORE_FILE_NAMES: Record<string, string> = {
  "kanji_main.json": "Kanji list",
  "kanji_extended_general.json": "Kanji meanings and readings",
  "kanji_nanori.json": "Name readings",
  "kanji_parts.json": "Kanji parts",
  "sound_parts.json": "Sound parts",
  "components.json": "Part names",
  "radicals.json": "Radicals",
  "radical_popover_text.json": "Radical details",
  "glyph_search.json": "Parts search",
  "sphmn_components.json": "Parts search (Scott)",
  "kanji_words.json": "Anchor words",
  "word_readings.json": "Word readings",
  "word_meanings.json": "Word meanings",
  "word_tags.json": "Word tags",
  "word_ranks.json": "Word frequency ranks",
  "cum_use.json": "Cumulative use chart",
  "kanji_decomposition.json": "Radical search",
  "similar_kanjis.json": "Similar kanji",
  "kanji_reading_details.json": "Reading usefulness",
  "indonesian_kanji_meanings.json": "Indonesian kanji meanings",
  "indonesian_word_meanings.json": "Indonesian word meanings",
  "kanji_structures.json": "Character structure",
  "glyph-graph.json": "Parts graph",
};

const LOOKUP_NAMES: Record<string, string> = {
  jisho: "Jisho lookup",
  jotoba: "Jotoba lookup",
  kanjiapi: "KanjiAPI lookup",
  handwriting: "Handwriting",
};

const AI_HOST_NAMES: Record<string, string> = {
  "api.openai.com": "OpenAI",
  "api.anthropic.com": "Anthropic",
  "api.x.ai": "xAI",
  "api.elevenlabs.io": "ElevenLabs",
  "generativelanguage.googleapis.com": "Gemini",
};

const fillTheKanjiName = (setId: string) => {
  const set = FILL_THE_KANJI_SETS.find(({ id }) => id === setId);
  return `Fill in the Kanji: ${set?.label ?? setId}`;
};

/** Other files of ours or our CDN, by path. */
const staticFileName = (path: string) => {
  if (path.endsWith(".svg")) return "Stroke order SVG";
  if (path.startsWith("/md/kanji-essays/")) return "Kanji essay";
  if (path.startsWith("/md/")) return "Docs page";
  if (path.startsWith("/sounds/")) return "Sound effect";
  if (path.startsWith("/yomiage/")) return "Offline Japanese voice";
  if (/^\/(onnx|js|assets)\//.test(path)) return "Handwriting model";
  return null;
};

/** A kanji's word lists, one file per kanji, named like their sections. */
const vocabularyName = (path: string) => {
  if (path.startsWith("/kanji-textbook-words")) return "Textbook Vocabulary";
  if (path.startsWith("/kanji-other-words")) return "Other Words";
  if (/^\/kanji-(common-)?words\//.test(path)) return "Sample Vocabulary";
  return null;
};

/** Some kanji have no essay or SVG: a 404 there is an answer, not a failure. */
const isExpected404 = (name: string) =>
  name === "Stroke order SVG" || name === "Kanji essay";

const other = (name: string): RequestLabel => ({ group: "other", name });

/**
 * What to call a request in the Failed Network Requests list, or null to leave
 * it out: expected 404s, and account sync, which has its own failed operations
 * list. Only these names are ever saved, never the URL: it can hold searched
 * words or ids.
 */
export const describeRequest = (
  url: string,
  status?: number
): RequestLabel | null => {
  const { origin, hostname, pathname } = new URL(url, window.location.origin);
  const engineUrl = import.meta.env.VITE_ENGINE_API_BASE_URL;
  if (engineUrl) {
    const engine = new URL(engineUrl, window.location.origin);
    if (origin === engine.origin && pathname.startsWith(engine.pathname))
      return null;
  }

  const coreFile = pathname.match(/^\/json\/(?:v2\/)?([^/]+\.json)$/)?.[1];
  if (coreFile)
    return {
      group: "core",
      name: CORE_FILE_NAMES[coreFile] ?? coreFile,
      file: coreFile,
    };

  const setId = pathname.match(/^\/json\/fill-the-kanji\/([^/]+)\//)?.[1];
  if (setId) return { group: "game", name: fillTheKanjiName(setId) };
  if (pathname.startsWith("/json/katakana/"))
    return { group: "game", name: "Speed Katakana" };

  const vocabulary = vocabularyName(pathname);
  if (vocabulary) return { group: "vocabulary", name: vocabulary };

  const lookup = pathname.match(/^\/api\/([^/]+)$/)?.[1];
  if (lookup && LOOKUP_NAMES[lookup]) return other(LOOKUP_NAMES[lookup]);
  if (AI_HOST_NAMES[hostname])
    return other(`AI provider (${AI_HOST_NAMES[hostname]})`);

  const name = staticFileName(pathname);
  if (name) return status === 404 && isExpected404(name) ? null : other(name);
  return origin === window.location.origin ? null : other(hostname);
};
