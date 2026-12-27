/** CDN origin from `VITE_ENV_ASSET_URL` (set in Cloudflare Pages). No trailing slash. */
const ASSETS_BASE_URL = (import.meta.env.VITE_ENV_ASSET_URL ?? "").replace(
  /\/$/,
  ""
);

/**
 * A core data file's URL with its content hash, `/json/v2/kanji_main.json?v=<hash>`.
 * vite.config.ts hashes these files at build time, so a build only ever asks
 * for the data it was built with: the service worker caches these URLs for
 * good, and a changed file gets a new URL. Unit tests define no hashes and get
 * the plain path.
 */
const versionedJson = (dir: string, file: string) => {
  const version = __CORE_JSON_VERSIONS__[file];
  if (version == null) return `${dir}${file}`;
  return `${dir}${file}?v=${version}`;
};

const coreJson = (file: string) => versionedJson("/json/v2/", file);

const assetsPaths = {
  MAIN_KANJI_INFO_FILE_PATH: coreJson("kanji_main.json"),
  EXTENDED_GENERAL_FILE_PATH: coreJson("kanji_extended_general.json"),
  KANJI_NANORI_FILE: coreJson("kanji_nanori.json"),
  KANJI_PARTS_FILE: coreJson("kanji_parts.json"),
  SOUND_PARTS_FILE: coreJson("sound_parts.json"),
  COMPONENTS_FILE: coreJson("components.json"),
  RADICALS_FILE: coreJson("radicals.json"),
  RADICAL_POPOVER_TEXT_FILE: coreJson("radical_popover_text.json"),
  GLYPH_SEARCH_FILE: coreJson("glyph_search.json"),
  SPHMN_COMPONENTS_FILE: coreJson("sphmn_components.json"),
  // Each kanji's anchor and sample words, then each word's facts, once per word.
  KANJI_WORDS_FILE: coreJson("kanji_words.json"),
  WORD_READINGS_FILE: coreJson("word_readings.json"),
  WORD_MEANINGS_FILE: coreJson("word_meanings.json"),
  WORD_TAGS_FILE: coreJson("word_tags.json"),
  WORD_RANKS_FILE: coreJson("word_ranks.json"),
  CUM_USE: coreJson("cum_use.json"),
  KANJI_SVGS: `${ASSETS_BASE_URL}/kanji/`,
  KANJI_VOCAB: `${ASSETS_BASE_URL}/kanji-common-words/v9`, // Note: No slash at the end is intentional
  TEXT_BOOK_VOCAB: `${ASSETS_BASE_URL}/kanji-textbook-words/v10`, // Note: No slash at the end is intentional
  OTHER_WORDS_VOCAB: `${ASSETS_BASE_URL}/kanji-other-words/v1`, // Note: No slash at the end is intentional
  dev: {
    KANJI_SVGS: "https://kanjivg.tagaini.net/kanjivg/kanji/",
    KANJI_VOCAB: "/kanji-words/v9", // Note: No slash at the end is intentional
    TEXT_BOOK_VOCAB: "/kanji-textbook-words-min", // Note: No slash at the end is intentional
    OTHER_WORDS_VOCAB: "/kanji-other-words", // Note: No slash at the end is intentional
  },
  KANJI_DECOMPOSITION: coreJson("kanji_decomposition.json"),
  SIMILAR_KANJIS: coreJson("similar_kanjis.json"),
  KANJI_READING_DETAILS: coreJson("kanji_reading_details.json"),
  // Opt-in (User Preferences); fetched only once that switch is turned on.
  INDONESIAN_KANJI_MEANINGS: coreJson("indonesian_kanji_meanings.json"),
  INDONESIAN_WORD_MEANINGS: coreJson("indonesian_word_meanings.json"),
  // One merged file in place of the four per-source structure files: 50 KB
  // gzipped against 66 KB over four requests.
  KANJI_STRUCTURES: coreJson("kanji_structures.json"),
  ICON_SVG: "/img/v3/app-logo.svg",
  SPEED_KATAKANA_CHALLENGE_SET: "/json/katakana/challenge-set-", // append `<setNumber>.json`
  FILL_THE_KANJI_SET: "/json/fill-the-kanji/", // append `<setId>/<chunk>.json`
  // Every kanji's parts graph, from kanji-glyph-graph
  // (scripts/copy-glyph-graph-data.mjs).
  GLYPH_GRAPH_FILE: versionedJson("/json/", "glyph-graph.json"),
  // The chimes after a correct answer (User Preferences → Audio Feedback).
  CORRECT_SOUND: "/sounds/correct.mp3",
  CORRECT_ALT_SOUND: "/sounds/correct-alt.wav",
  TINK_SOUND: "/sounds/tink.wav",
};

export const SAMPLE_VOCAB_PATH =
  import.meta.env.MODE === "development" || window.location.protocol === "http:"
    ? assetsPaths.dev.KANJI_VOCAB
    : assetsPaths.KANJI_VOCAB;

export const TEXT_BOOK_VOCAB_PATH =
  import.meta.env.MODE === "development" || window.location.protocol === "http:"
    ? assetsPaths.dev.TEXT_BOOK_VOCAB
    : assetsPaths.TEXT_BOOK_VOCAB;

export const OTHER_WORDS_VOCAB_PATH =
  import.meta.env.MODE === "development" || window.location.protocol === "http:"
    ? assetsPaths.dev.OTHER_WORDS_VOCAB
    : assetsPaths.OTHER_WORDS_VOCAB;

export default assetsPaths;
