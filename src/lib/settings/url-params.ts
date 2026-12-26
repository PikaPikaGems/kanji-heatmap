export const URL_PARAMS = {
  openKanji: "open",
  textSearch: {
    type: "search-type",
    text: "search-text",
    /** "glyphs" search: match direct parts only. */
    directPartsOnly: "search-direct-parts",
    /** "glyphs" search: 食* also matches the kanji with 食. */
    variantsMatchOriginal: "search-variant-originals",
  },
  filterSettings: {
    strokeRange: { min: "filter-stroke-min", max: "filter-stroke-max" },
    jlpt: "filter-jlpt",
    jouyouGrade: "filter-jouyou-grade",
    freq: {
      source: "filter-freq-source",
      rankRange: { min: "filter-freq-rank-min", max: "filter-freq-rank-max" },
    },
    bookmarkedOnly: "filter-bookmarked-only",
    withAnchorWordsOnly: "filter-anchor-words-only",
  },
  sortSettings: {
    primary: "sort-primary",
    secondary: "sort-secondary",
  },
  bgSrc: "bg-src",
  /** Speed Katakana challenge set id (`/speed-katakana?challenge=200`). */
  challenge: "challenge",
  /** Fill in the Kanji set and batch (`/fill-in-the-kanji?set=n4&batch=12`). */
  fillTheKanjiSet: "set",
  fillTheKanjiBatch: "batch",
} as const;
