import wanakana from "@/lib/wanakana-adapter";
import { JLPTOptionsCount, JLPTRank, JLTPTtypes } from "@/lib/jlpt";
import { JouyouGradeOptionsCount, toJouyouGradeType } from "@/lib/jouyou-grade";
import { matchesSelectionFilter } from "@/lib/selection-filter";
import {
  KanjiGeneralInfo,
  KanjiMainInfo,
} from "@/lib/kanji/kanji-worker-types";
import { SearchSettings, SearchType } from "@/lib/settings/settings";
import {
  K_JLPT,
  K_JOUYOU_KEY,
  K_KKLC_INDEX,
  K_MEANING_KEY,
  K_RTK_INDEX,
  K_STROKES,
  K_TOPOKANJI_TWITTER_INDEX,
  K_WK_LVL,
} from "@/lib/options/options-constants";
import { FREQ_RANK_OPTIONS_NONE_REMOVED } from "@/lib/options/options-arr";
import { getFrequency } from "@/lib/options/options-label-maps";
import { SortKey } from "@/lib/options/options-types";
import { isKanji } from "@/lib/utils";
import { hasNoFilters } from "@/lib/results-utils";

type DataPool = {
  main: Record<string, KanjiMainInfo>;
  /** Meanings and readings. Lazily loaded: absent until a text search needs it. */
  extended: Record<string, KanjiGeneralInfo>;
  similar?: Record<string, string[]>;
  /** Indonesian meanings per kanji. Present only for opted-in "meanings" searches. */
  indonesian?: Record<string, string[]>;
};

const jlptSort = (a: JLTPTtypes, b: JLTPTtypes) => {
  const rankA = JLPTRank[a];
  const rankB = JLPTRank[b];
  return rankA - rankB;
};

const alphaSort = (a: string, b: string) => {
  const lowerA = a.toLowerCase();
  const lowerB = b.toLowerCase();
  if (lowerA < lowerB) {
    return -1;
  }
  if (lowerA > lowerB) {
    return 1;
  }
  return 0;
};

const numericSort = (a: number, b: number) => {
  if (a === b) return 0;
  if (a === -1) return 1;
  if (b === -1) return -1;
  return a - b;
};

const freqSort = (a?: number | null, b?: number | null) => {
  const numA = a ?? Number.MAX_VALUE;
  const numB = b ?? Number.MAX_VALUE;
  return numA - numB;
};

export const filterByKanjiSimple = (
  allKanji: string[],
  settings: SearchSettings,
  kanjiPool: DataPool
) => {
  const jlptFilters = new Set(settings.filterSettings.jlpt);
  const gradeFilters = new Set(settings.filterSettings.jouyouGrade);
  const minStrokes = settings.filterSettings.strokeRange.min;
  const maxStrokes = settings.filterSettings.strokeRange.max;
  const freqFilter = settings.filterSettings.freq;

  return allKanji
    .filter((kanji) => {
      const info = kanjiPool.main[kanji];
      if (info == null) {
        return false;
      }
      return matchesSelectionFilter(jlptFilters, JLPTOptionsCount, info.jlpt);
    })
    .filter((kanji) => {
      // Strokes and grade live on the main info, so this filter no longer
      // needs the extended file to be loaded. A kanji missing from main is
      // skipped rather than crashing the worker.
      const info = kanjiPool.main[kanji];
      if (info == null) {
        return false;
      }
      const withinRange =
        maxStrokes >= info.strokes && info.strokes >= minStrokes;
      const grade = toJouyouGradeType(info.jouyouGrade);
      const matchesGrade =
        grade != null &&
        matchesSelectionFilter(gradeFilters, JouyouGradeOptionsCount, grade);
      return withinRange && matchesGrade;
    })
    .filter((kanji) => {
      if (freqFilter.source === "none") {
        return true;
      }
      const info = kanjiPool.main[kanji];
      if (info == null) {
        return false;
      }
      const freq = getFrequency(freqFilter.source, info) ?? Number.MAX_VALUE;
      const withinRange =
        freq >= freqFilter.rankRange.min && freq <= freqFilter.rankRange.max;
      return withinRange;
    });
};

// How each search type interprets the query text: how the text is normalized
// before matching, and what makes a kanji a hit. Adding a search type means
// adding one entry here (the SearchType record makes forgetting one a type
// error) instead of editing scattered branches inside filterKanji.
type MatchContext = {
  pool: DataPool;
  /** The normalized search text. */
  text: string;
  /** Kanji characters extracted from the text (for kanji-list searches). */
  kanjiSet: Set<string>;
};

type SearchDescriptor = {
  normalize: (trimmedText: string) => string;
  match: (kanji: string, ctx: MatchContext) => boolean;
};

const toHiraganaText = (text: string) => wanakana.toHiragana(text);
const toRomajiText = (text: string) => wanakana.toRomaji(text.toLowerCase());
const keepRawText = (text: string) => text;

// multi-kanji and the handwriting variants all match against the kanji
// characters found in the query text.
const kanjiListSearch: SearchDescriptor = {
  normalize: keepRawText,
  match: (kanji, { kanjiSet }) => kanjiSet.has(kanji),
};

// similar has its own expansion path in filterKanji, and radicals,
// glyphs and scott-parts are handled by searchByRadical / searchByParts — inside plain
// text filtering they all match everything.
const matchEverything: SearchDescriptor = {
  normalize: keepRawText,
  match: () => true,
};

const SEARCH_DESCRIPTORS: Record<SearchType, SearchDescriptor> = {
  keyword: {
    normalize: toRomajiText,
    match: (kanji, { pool, text }) =>
      pool.main[kanji]?.keyword.includes(text) ?? false,
  },
  meanings: {
    normalize: toRomajiText,
    match: (kanji, { pool, text }) =>
      (pool.main[kanji]?.keyword.includes(text) ?? false) ||
      pool.extended[kanji]?.meanings.find((meaning) =>
        meaning.includes(text)
      ) != null ||
      pool.indonesian?.[kanji]?.find((meaning) =>
        meaning.toLowerCase().includes(text)
      ) != null,
  },
  onyomi: {
    normalize: toHiraganaText,
    match: (kanji, { pool, text }) =>
      pool.extended[kanji]?.allOn.has(text) ?? false,
  },
  kunyomi: {
    normalize: toHiraganaText,
    match: (kanji, { pool, text }) =>
      pool.extended[kanji]?.allKunStripped.has(text) ?? false,
  },
  readings: {
    normalize: toHiraganaText,
    match: (kanji, { pool, text }) => {
      const extended = pool.extended[kanji];
      if (extended == null) {
        return false;
      }
      return extended.allOn.has(text) || extended.allKunStripped.has(text);
    },
  },
  "multi-kanji": kanjiListSearch,
  handwriting: kanjiListSearch,
  "handwriting-alt": kanjiListSearch,
  "handwriting-alt-2": kanjiListSearch,
  similar: matchEverything,
  radicals: matchEverything,
  glyphs: matchEverything,
  "scott-parts": matchEverything,
};

const extractKanjiCharacters = (text: string) =>
  text.split("").filter((character) => {
    return (
      wanakana.isHiragana(character) === false &&
      wanakana.isKatakana(character) === false &&
      wanakana.isRomaji(character) === false &&
      wanakana.isJapanese(character)
    );
  });

export const filterKanji = (
  allKanji: string[],
  settings: SearchSettings,
  kanjiPool: DataPool
) => {
  const textSearch = settings.textSearch;
  const descriptor = SEARCH_DESCRIPTORS[textSearch.type];
  const textToSearch = descriptor.normalize(textSearch.text.trim());

  if (textSearch.type === "similar" && textToSearch !== "") {
    const queryKanjis = textToSearch.split("").filter(isKanji);
    const similarMap = kanjiPool.similar ?? {};
    const ordered: string[] = [];
    const seen = new Set<string>();

    for (const kanji of queryKanjis) {
      if (!seen.has(kanji)) {
        ordered.push(kanji);
        seen.add(kanji);
      }
      for (const similar of similarMap[kanji] ?? []) {
        if (!seen.has(similar)) {
          ordered.push(similar);
          seen.add(similar);
        }
      }
    }

    const inPool = ordered.filter((kanji) => kanjiPool.main[kanji] != null);
    const filtered = filterByKanjiSimple(inPool, settings, kanjiPool);

    // Kanji outside the main set have nothing to filter or sort by, so —
    // like multi-kanji — they only show with the default settings, in the
    // similar-map order (most similar first) among the kanji we know.
    if (!hasNoFilters(settings) || settings.sortSettings.primary !== "none") {
      return filtered;
    }
    const kept = new Set(filtered);
    return ordered.filter(
      (kanji) => kanjiPool.main[kanji] == null || kept.has(kanji)
    );
  }

  // TODO: add logic early exit (return all)
  // when we know there's no need to filter
  // IE:
  // - all strokes selected
  // - no search text
  // - freq filter source = none
  // - all-jlpt selected
  // Also add a LRU cache of recently computed results
  const ctx: MatchContext = {
    pool: kanjiPool,
    text: textToSearch,
    kanjiSet: new Set(extractKanjiCharacters(textToSearch)),
  };
  const filteredBySearchText =
    textToSearch === ""
      ? allKanji
      : allKanji.filter((kanji) => descriptor.match(kanji, ctx));

  return filterByKanjiSimple(filteredBySearchText, settings, kanjiPool);
};

// Every sort key is answered by the main info, which is why sorting works
// before the lazily-loaded datasets have arrived.
type SortComparator = (a: KanjiMainInfo, b: KanjiMainInfo) => number;

// One comparator per sort key; unknown keys (e.g. "none" as a secondary)
// simply don't compare.
const SORT_COMPARATORS: Record<string, SortComparator> = {
  [K_JLPT]: (a, b) => jlptSort(a.jlpt, b.jlpt),
  [K_JOUYOU_KEY]: (a, b) => numericSort(a.jouyouGrade, b.jouyouGrade),
  [K_STROKES]: (a, b) => numericSort(a.strokes, b.strokes),
  [K_WK_LVL]: (a, b) => numericSort(a.wk, b.wk),
  [K_RTK_INDEX]: (a, b) => numericSort(a.rtk, b.rtk),
  [K_KKLC_INDEX]: (a, b) => numericSort(a.kklcIndex, b.kklcIndex),
  [K_TOPOKANJI_TWITTER_INDEX]: (a, b) =>
    numericSort(a.topoTwitterIndex, b.topoTwitterIndex),
  [K_MEANING_KEY]: (a, b) => alphaSort(a.keyword, b.keyword),
  ...Object.fromEntries(
    FREQ_RANK_OPTIONS_NONE_REMOVED.map((freqKey) => [
      freqKey,
      ((a, b) =>
        freqSort(
          getFrequency(freqKey, a),
          getFrequency(freqKey, b)
        )) satisfies SortComparator,
    ])
  ),
};

const compareBy = (sortKey: SortKey, a: KanjiMainInfo, b: KanjiMainInfo) =>
  SORT_COMPARATORS[sortKey]?.(a, b) ?? 0;

export const sortKanji = (
  kanjiList: string[],
  settings: Pick<SearchSettings, "sortSettings">,
  kanjiPool: DataPool
) => {
  const primarySort = settings.sortSettings.primary;
  const secondarySort = settings.sortSettings.secondary;

  if (primarySort === "none") {
    return kanjiList;
  }

  // TODO: Also add a LRU cache of recently computed results
  return kanjiList.sort((a, b) => {
    const mainA = kanjiPool.main[a];
    const mainB = kanjiPool.main[b];
    if (mainA == null || mainB == null) {
      return 0;
    }

    const compareVal = compareBy(primarySort, mainA, mainB);
    if (compareVal != 0) {
      return compareVal;
    }

    return compareBy(secondarySort, mainA, mainB);
  });
};

export const searchKanji = (settings: SearchSettings, kanjiPool: DataPool) => {
  const allKanji = Object.keys(kanjiPool.main);
  const filteredKanji = filterKanji(allKanji, settings, kanjiPool);
  return sortKanji(filteredKanji, settings, kanjiPool);
};

export const getSortedByStrokeCount = (kanjiPool: DataPool) => {
  const allKanji = Object.keys(kanjiPool.main);
  return allKanji.sort((a, b) => {
    const strokesA = kanjiPool.main[a]?.strokes ?? -1;
    const strokesB = kanjiPool.main[b]?.strokes ?? -1;
    return numericSort(strokesA, strokesB);
  });
};

export const searchByRadical = (
  initialKanjis: string[],
  settings: SearchSettings,
  kanjiPool: DataPool,
  kanjiDecompositionCache: Record<string, Set<string>>,
  radicalStrokeCountMap: Record<string, string>
) => {
  // override minimum stroke count by user with
  // the largest stroke count given all the selected radicals
  // if largest strokecount is creater than user input minimum stroke count
  const prevMin = settings.filterSettings.strokeRange.min;
  const radicalPayload = [...settings.textSearch.text];
  const newMin = radicalPayload.reduce((acc, current) => {
    const count = radicalStrokeCountMap[current];
    return count == null ? acc : Math.max(acc, Number(count));
  }, prevMin);
  settings.filterSettings.strokeRange.min = newMin;

  return searchByParts(
    initialKanjis,
    radicalPayload,
    settings,
    kanjiPool,
    kanjiDecompositionCache
  );
};

/**
 * Kanji that contain every part in `parts`, after the user's filters, plus
 * every part found in those kanji (which parts can still narrow the result).
 * Shared by the radical, glyph and Parts (Scott) searches; `partsOfKanji` is the index
 * that decides what "contains" means.
 */
export const searchByParts = (
  initialKanjis: string[],
  parts: string[],
  settings: SearchSettings,
  kanjiPool: DataPool,
  partsOfKanji: Record<string, Set<string>>
) => {
  // apply user filter settings first
  const filteredKanjisSimple = filterByKanjiSimple(
    initialKanjis,
    settings,
    kanjiPool
  );

  // if kanji has all the parts in the set then include this in the search result
  const filteredKanjis = filteredKanjisSimple.filter((kanji) => {
    const kanjiParts = partsOfKanji[kanji];
    if (kanjiParts == null) {
      return false;
    }
    return parts.every((part) => kanjiParts.has(part));
  });

  const kanjis = sortKanji(filteredKanjis, settings, kanjiPool);

  // get all parts in all the remaining kanjis
  const possibleRadicals = kanjis.reduce((acc, kanji) => {
    partsOfKanji[kanji]?.forEach((item) => acc.add(item));
    return acc;
  }, new Set<string>([]));

  return { kanjis, possibleRadicals };
};
