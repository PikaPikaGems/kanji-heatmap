/** CDN origin from `VITE_ENV_ASSET_URL` (set in Cloudflare Pages). No trailing slash. */
const ASSETS_BASE_URL = (import.meta.env.VITE_ENV_ASSET_URL ?? "").replace(
  /\/$/,
  ""
);

const assetsPaths = {
  MAIN_KANJI_INFO_FILE_PATH: "/json/v2/kanji_main.json",
  EXTENDED_GENERAL_FILE_PATH: "/json/v2/kanji_extended_general.json",
  KANJI_PARTS_FILE: "/json/v2/kanji_parts.json",
  COMPONENTS_FILE: "/json/v2/components.json",
  RADICALS_FILE: "/json/v2/radicals.json",
  RADICAL_POPOVER_TEXT_FILE: "/json/v2/radical_popover_text.json",
  SPHMN_COMPONENTS_FILE: "/json/v2/sphmn_components.json",
  // Each kanji's anchor and sample words, then each word's facts, once per word.
  KANJI_WORDS_FILE: "/json/v2/kanji_words.json",
  WORD_READINGS_FILE: "/json/v2/word_readings.json",
  WORD_MEANINGS_FILE: "/json/v2/word_meanings.json",
  WORD_TAGS_FILE: "/json/v2/word_tags.json",
  WORD_RANKS_FILE: "/json/v2/word_ranks.json",
  CUM_USE: "/json/v2/cum_use.json",
  KANJI_SVGS: `${ASSETS_BASE_URL}/kanji/`,
  KANJI_VOCAB: `${ASSETS_BASE_URL}/kanji-common-words/v8`, // Note: No slash at the end is intentional
  TEXT_BOOK_VOCAB: `${ASSETS_BASE_URL}/kanji-textbook-words/v9`, // Note: No slash at the end is intentional
  dev: {
    KANJI_SVGS: "https://kanjivg.tagaini.net/kanjivg/kanji/",
    KANJI_VOCAB: "/kanji-words/v8", // Note: No slash at the end is intentional
    TEXT_BOOK_VOCAB: "/kanji-textbook-words-min", // Note: No slash at the end is intentional
  },
  KANJI_DECOMPOSITION: "/json/v2/kanji_decomposition.json",
  SIMILAR_KANJIS: "/json/v2/similar_kanjis.json",
  KANJI_READING_DETAILS: "/json/v2/kanji_reading_details.json",
  // Opt-in (User Preferences); fetched only once that switch is turned on.
  INDONESIAN_KANJI_MEANINGS: "/json/v2/indonesian_kanji_meanings.json",
  INDONESIAN_WORD_MEANINGS: "/json/v2/indonesian_word_meanings.json",
  // One merged file in place of the four per-source structure files: 50 KB
  // gzipped against 66 KB over four requests.
  KANJI_STRUCTURES: "/json/v2/kanji_structures.json",
  ICON_SVG: "/img/v3/app-logo.svg",
  SPEED_KATAKANA_CHALLENGE_SET: "/json/katakana/challenge-set-", // append `<setNumber>.json`
  FILL_THE_KANJI_SET: "/json/fill-the-kanji/", // append `<setId>/<chunk>.json`
  // From kanji-glyph-graph (scripts/copy-glyph-graph-data.mjs).
  GLYPH_GRAPH: "/glyph-graph/", // append `<5-hex code>.json`
  SPEED_KATAKANA_CORRECT_SOUND: "/sounds/correct.mp3",
};

export const SAMPLE_VOCAB_PATH =
  import.meta.env.MODE === "development" || window.location.protocol === "http:"
    ? assetsPaths.dev.KANJI_VOCAB
    : assetsPaths.KANJI_VOCAB;

export const TEXT_BOOK_VOCAB_PATH =
  import.meta.env.MODE === "development" || window.location.protocol === "http:"
    ? assetsPaths.dev.TEXT_BOOK_VOCAB
    : assetsPaths.TEXT_BOOK_VOCAB;

export default assetsPaths;
