import type { FailedRequest } from "@/lib/failed-requests/watch-fetch";
import type {
  AnchorIndex,
  AnchorWordBasics,
  KanjiAnchorWords,
} from "./anchor-words";
import type { GlyphData } from "kanji-glyph-graph/core";
import { JLTPTtypes } from "../jlpt";
import type { RadicalPopoverDetails, RadicalsRuntime } from "../radicals";
import type {
  KanjiReadingEntry,
  KanjiReadingEntrySmall,
  KanjiStructureEntry,
  KanjiumEntry,
  MultiKanjiStructureEntry,
} from "../kanji-section-constants";
import type { GlyphDrawerEntry } from "../glyph-search";
import type { SearchSettings } from "../settings/settings";
import type { GeneralKanjiItem, HoverItemReturnData } from "./kanji-info-types";

export type KanjiMainInfo = {
  keyword: string;
  jlpt: JLTPTtypes;
  on: string;
  kun: string;
  frequency: KanjiInfoFrequency;
  // Sort and filter read these. They live here rather than in the extended
  // info because sort settings are URL-reachable at first paint, so requiring
  // the extended file would make it eager again.
  strokes: number;
  jouyouGrade: number;
  wk: number;
  kklcIndex: number;
  rtk: number;
  topoTwitterIndex: number;
};

export type GetBasicKanjiInfo = (kanji: string) => {
  keyword: string;
  jlpt?: JLTPTtypes;
  on?: string;
  kun?: string;
  frequency?: KanjiInfoFrequency;
  jouyouGrade?: number;
} | null;

export type KanjiInfoFrequency = {
  netflix: number | null; //rank_netflix,
  twitter: number | null; //rank_twitter,
  google: number | null; //rank_google,
  wkfr: number | null; //rank_wkfr,
  wikiChar: number | null; //rank_wikipedia_char,
  wikiDoc: number | null; //rank_wikipedia_doc,
  aozoraChar: number | null; //rank_aozora_char,
  aozoraDoc: number | null; //rank_aozora_doc,
  onlineNewsChar: number | null; //rank_online_news_char,
  onlineNewsDoc: number | null; //rank_online_news_doc,
  novels5100: number | null; //rank_novels_5100,
  dramaSubs: number | null; //rank_drama_subtitles,
  kuf: number | null; //rank_kuf,
  mcd: number | null; //rank_mcd,
  bunka: number | null; //rank_bunka,
  kd: number | null; //rank_kd,
  jisho: number | null; //rank_jisho,
  jiten: number | null; // rank_jiten,
  jpdb: number | null; // rank_jpdb,
};

/**
 * Meanings and readings: what the details "General Information" section shows
 * and what meaning/reading searches match against.
 */
export type KanjiGeneralInfo = {
  meanings: string[];
  allOn: Set<string>;
  allKun: Set<string>;
  // allKun with okurigana markers stripped, so a typed reading matches.
  allKunStripped: Set<string>;
  /** The readings of allOn and allKun that the jōyō table lists. */
  officialOn?: Set<string>;
  officialKun?: Set<string>;
  /** officialKun stripped like allKunStripped. */
  officialKunStripped?: Set<string>;
};

/** The kanji's parts and sound part (kanji_parts.json), for the hover card. */
export type KanjiHoverInfo = {
  parts: string[];
  /** The component that signals this kanji's sound; undefined when none. */
  phonetic?: string;
};

/** sound_parts.json: a sound part's kanji, each list joined into a string. */
export type SoundPartsResponseType = Record<
  string,
  [right: string, wrong: string, ownReading: string]
>;

/**
 * How well a sound part's hint holds for the kanji that have it, counting the
 * part itself when it is a kanji.
 */
export type SoundPartInfo = {
  /** Kanji with exactly its sound as one of their onyomi. */
  right: string[];
  /** Kanji that have the part but aren't read so. */
  wrong: string[];
  /** The part's own reading when it is another one (意 い), else "". */
  ownReading: string;
};

/** One entry of a component in components.json. */
export type ComponentInfo = {
  /** Keyword; absent when no source has one for this component. */
  k?: string;
  /** Sounds this component signals. */
  s?: string[];
  /**
   * For a part with * (戈*): a short sentence saying what it is and how it
   * differs from the character shown.
   */
  d?: string;
};

export type ComponentsMap = Record<string, ComponentInfo>;

export type GeneralInfoResponseType = Record<
  string,
  [
    meanings: string[],
    allOn: string[],
    allKun: string[],
    // The readings of allOn and allKun that the jōyō table (常用漢字表)
    // lists for the kanji, spelled the same. Absent in data built before them.
    officialOn?: string[],
    officialKun?: string[],
  ]
>;

export type KanjiPartsResponseType = Record<
  string,
  [parts: string[], phonetic: string]
>;

/** word_readings.json: word → its readings, "・"-joined. */
export type WordReadingsResponseType = Record<string, string>;

/** word_meanings.json: word → its English gloss. */
export type WordMeaningsResponseType = Record<string, string>;

/**
 * One entry of public/json/v2/kanji_structures.json.
 *
 * Short keys, and a source is omitted rather than nulled: coverage per source
 * runs 2,061–2,426 of 2,426 kanji, so most entries are missing at least one.
 * The worker expands these into `MultiKanjiStructureEntry` so the detail
 * sections keep reading named fields.
 */
export type StructuresResponseType = Record<
  string,
  {
    /** hlorenzi: `{type, semantic?, phonetic?}`. */
    hl?: KanjiStructureEntry;
    /** kanjium: `[semantic, radicalVariant, phonetic, ids, structureType]`. */
    ka?: KanjiumEntry;
    /** scott component list. */
    sc?: string[];
    /** yagays component list. */
    ya?: string[];
    /** TopoKanji component list (the card shows KH parts instead). */
    tk?: string[];
  }
>;

/** One entry of public/json/v2/kanji_reading_details.json. */
export type ReadingDetailsResponseType = Record<
  string,
  KanjiReadingEntrySmall[]
>;

/**
 * public/json/v2/indonesian_kanji_meanings.json: kanji → its Indonesian meanings
 * joined by commas ("seratus,ratus"). Kanji without any are absent.
 */
export type IndonesianMeaningsResponseType = Record<string, string>;

/**
 * public/json/v2/kanji_nanori.json: kanji → its KANJIDIC2 nanori joined by
 * commas ("はる,よし,よしみ,り"). Kanji without any are absent.
 */
export type NanoriResponseType = Record<string, string>;

/**
 * The search settings plus a personal preference that is not URL state:
 * whether a "meanings" search also matches Indonesian meanings.
 */
export type SearchRequest = SearchSettings & { includeIndonesian?: boolean };

export type WordMeaning = string;
// One furigana segment: text plus an optional reading.
export type { WordPartDetail } from "../furigana";

export type FreqList = [
  number, //rank_netflix,
  number, //rank_twitter,
  number, //rank_google,
  number, //rank_wkfr,
  number, //rank_wikipedia_char,
  number, //rank_wikipedia_doc,
  number, //rank_aozora_char,
  number, //rank_aozora_doc,
  number, //rank_online_news_char,
  number, //rank_online_news_doc,
  number, //rank_novels_5100,
  number, //rank_drama_subtitles,
  number, //rank_kuf,
  number, //rank_mcd,
  number, //rank_bunka,
  number, //rank_kd,
  number, //rank_jisho,
  number, //rank_jiten
  number, // rank_jpdb
];

/** One entry of public/json/v2/kanji_main.json. */
export type MainKanjiInfoItemType = [
  keyword: string,
  on: string,
  kun: string,
  jlptRaw: number,
  freq: FreqList,
  strokes: number,
  jouyouGrade: number,
  wk: number,
  kklcIndex: number,
  rtk: number,
  topoTwitterIndex: number,
];

export type MainKanjiInfoResponseType = Record<string, MainKanjiInfoItemType>;

// ---------------------------------------------------------------------------
// Worker protocol
//
// One entry per request: its payload and its response. The promise wrapper on
// the main thread and the HANDLERS map inside the worker both derive their
// types from this, so adding a request means one entry here plus one handler,
// and a mismatch on either side is a compile error rather than a runtime cast.
// ---------------------------------------------------------------------------

/**
 * The one copy of worker data that lives on the main thread. It exists because
 * grid tiles read keyword, frequency, JLPT and grade during render, where
 * awaiting a promise is not an option. Anchor words follow right after
 * (`anchor-index`).
 */
export type InitSnapshot = {
  mainInfoMap: Record<string, KanjiMainInfo>;
  componentsMap: ComponentsMap;
  radicals: RadicalsRuntime;
};

export type SearchResponse = {
  kanjis: string[];
  possibleRadicals?: Set<string>;
};

/** A word's readings ("・"-joined) and gloss; null when the word set doesn't have it. */
export type VocabInfoResponse = {
  word: string;
  reading: string;
  meaning: WordMeaning;
} | null;

export type WordsWithKanji = {
  /** The kanji's own words: its anchor words, then its sample words. */
  own: AnchorWordBasics[];
  /** Other kanji's words that have it, in kanji_words.json order. */
  others: AnchorWordBasics[];
};

export interface WorkerApi {
  /** One round trip that hands the main thread everything it reads during render. */
  init: { payload: undefined; response: InitSnapshot };
  /**
   * Warm remaining lazy datasets in the worker. Returns null — nothing to ship
   * to the main thread; caches stay worker-side.
   */
  preload: { payload: undefined; response: null };
  "retrieve-vocab-info": { payload: string; response: VocabInfoResponse };
  search: { payload: SearchRequest; response: SearchResponse };
  "search-result-count": { payload: SearchRequest; response: number };
  "kanji-hover": { payload: string; response: HoverItemReturnData };
  "kanji-general": { payload: string; response: GeneralKanjiItem };
  "component-map": { payload: undefined; response: ComponentsMap };
  /**
   * Every kanji's main word, its readings and its secondary word, sent once
   * right after `init`, for tiles, the anchor-words filter and mastery.
   */
  "anchor-index": { payload: undefined; response: AnchorIndex };
  /**
   * Every kanji's anchor words with readings and glosses, for practice decks
   * and mastery games, which look up many kanji at once.
   */
  "anchor-words-details": {
    payload: undefined;
    response: Record<string, KanjiAnchorWords<AnchorWordBasics>>;
  };
  /**
   * Every kanji's sample words that are no kanji's anchor word, for the Extra
   * Words deck. Kanji with none are left out; a word two kanji share is under
   * both.
   */
  "extra-words": {
    payload: undefined;
    response: Record<string, AnchorWordBasics[]>;
  };
  /**
   * Readings and glosses of just these words, looked up by the word itself
   * (word_readings.json, word_meanings.json), for review-pile words that are
   * no longer anchor words. Words in neither file are left out.
   */
  "word-basics": {
    payload: string[];
    response: Record<string, AnchorWordBasics>;
  };
  /**
   * One word's tags and tier (word_tags.json: anchor and sample words), for
   * word popovers. Null when it has none.
   */
  "word-tags": {
    payload: string;
    response: { tags: string[]; tier: string } | null;
  };
  /** One kanji's anchor words with tags, ranks and tier, for the drawer. */
  "kanji-anchor-words": {
    payload: string;
    response: KanjiAnchorWords | null;
  };
  /**
   * Every anchor or sample word, of any kanji, that has this kanji, for the
   * writing games' hints. No word is in it twice.
   */
  "words-with-kanji": { payload: string; response: WordsWithKanji };
  "kanji-similar": { payload: string; response: string[] };
  /**
   * Similar kanji for just these kanji (e.g. one Fill in the Kanji batch's),
   * so the whole map stays in the worker. Kanji with none map to [].
   */
  "similar-for-kanji": {
    payload: string[];
    response: Record<string, string[]>;
  };
  /** The whole similar map, for callers that look up many kanji at once. */
  "similar-map": { payload: undefined; response: Record<string, string[]> };
  /**
   * Whole-map responses rather than per-kanji: both back a detail section that
   * the user arrows through kanji by kanji, so one round trip on first open
   * beats a request per kanji, and it matches what the main-thread providers
   * these replaced already did.
   */
  /**
   * One kanji's structure entry, not the whole map. The drawer displays a
   * single kanji, and the worker already holds the map in memory, so the reply
   * is one small object rather than a 2,426-entry structured clone.
   */
  "kanji-structure": {
    payload: string;
    response: MultiKanjiStructureEntry | null;
  };
  /** One kanji's parts graph data; null outside the main set. */
  "glyph-graph": { payload: string; response: GlyphData | null };
  /** One radical's popover text and sounds; null when it has neither. */
  "radical-popover-text": {
    payload: string;
    response: RadicalPopoverDetails | null;
  };
  /** How many kanji the radical search finds for a drawer radical. */
  "radical-search-count": { payload: string; response: number };
  /** One sound part's kanji; null for a part that is not a sound part. */
  "sound-part": {
    payload: string;
    response: SoundPartInfo | null;
  };
  /** Glyph drawer: every glyph, in most kanji first. */
  "glyph-drawer": {
    payload: undefined;
    response: GlyphDrawerEntry[];
  };
  /** Parts (Scott) drawer: `[component, match count, strokes]` in drawer order. */
  "sphmn-drawer": {
    payload: undefined;
    response: [string, number, number | null][];
  };
  /** One kanji's reading breakdown; empty and absent both answer null. */
  "kanji-reading-details": {
    payload: string;
    response: KanjiReadingEntry[] | null;
  };
  /**
   * Downloads indonesian_kanji_meanings.json into the worker. Sent when the
   * user turns on "Show Indonesian kanji meanings", so a failed download can
   * turn the switch back off.
   */
  "indonesian-kanji-meanings-load": { payload: undefined; response: null };
  /** One kanji's Indonesian meanings (payload: the kanji); null when none. */
  "indonesian-kanji-meanings": { payload: string; response: string[] | null };
  /**
   * Downloads indonesian_word_meanings.json into the worker. Sent when the
   * user turns on "Prefer Indonesian vocabulary glosses", so a failed download
   * can turn the switch back off.
   */
  "indonesian-word-meanings-load": { payload: undefined; response: null };
  /** One word's Indonesian gloss (payload: the word); null when none. */
  "indonesian-word-meaning": { payload: string; response: string | null };
}

export type KanjiWorkerRequestName = keyof WorkerApi;

/** The `{type, payload}` envelope for one request name. */
export type WorkerRequestOf<K extends KanjiWorkerRequestName> =
  undefined extends WorkerApi[K]["payload"]
    ? { type: K; payload?: WorkerApi[K]["payload"] }
    : { type: K; payload: WorkerApi[K]["payload"] };

export type KanjiWorkerRequest = {
  [K in KanjiWorkerRequestName]: WorkerRequestOf<K>;
}[KanjiWorkerRequestName];

export type OnMessageRequestType = {
  id: number;
  data: KanjiWorkerRequest;
};

/** Sent unasked: a request made by the worker failed (see watchFetch). */
export type WorkerFailedRequestMessage = { failedRequest: FailedRequest };

export type PostMessageResponseType = {
  id: number;
  response: {
    requestType: KanjiWorkerRequestName;
    error?: { message: string } | null;
    status: "COMPLETED" | "ERRORED";
    data?: unknown;
  };
};
