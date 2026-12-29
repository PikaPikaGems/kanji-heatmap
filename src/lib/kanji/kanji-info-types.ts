import { JLTPTtypes } from "../jlpt";
import { KanjiInfoFrequency, WordPartDetail } from "./kanji-worker-types";

export type KanjiInfoRequestType = "hover-card" | "general" | "radical-keyword";

type VocabWord = {
  word: string;
  /** All its readings, "・"-joined; wordPartDetails only has the first. */
  reading?: string;
  meaning: string;
  wordPartDetails: WordPartDetail[];
};

export type VocabExtendedInfo = {
  vocabInfo?: {
    // null (not undefined) when the kanji has no first/second sample word —
    // that is what the worker's retrieveVocabInfo returns.
    first?: VocabWord | null;
    second?: VocabWord | null;
  };
};
export type KanjiWordDetails = {
  word: string;
  /** All its readings, "・"-joined; wordPartDetails only has the first. */
  reading?: string;
  meaning: string;
  // word: part details
  // "行為": [["行", "こう"], ["為","い"]]
  wordPartDetails: WordPartDetail[];
  partsList: {
    kanji: string;
    keyword: string;
  }[];
};

export type GeneralKanjiItem = {
  allOn: string[];
  allKun: string[];
  /** The readings of allOn and allKun that the jōyō table lists, spelled the same. */
  officialOn: string[];
  officialKun: string[];
  /**
   * KANJIDIC2's nanori (readings used in names), mostly ones that are not
   * already onyomi or kunyomi. Empty when the kanji has none; absent when
   * kanji_nanori.json could not be loaded (offline before it was cached).
   */
  nanori?: string[];
  meanings: string[];
  jouyouGrade: number;
  wk: number;
  rtk: number;
  strokes: number;
  kklcIndex: number;
  topoTwitterIndex: number;
  jlpt: JLTPTtypes;
};

export type HoverItemReturnData = {
  keyword: string;
  on: string;
  kun: string;
  jlpt: JLTPTtypes;
  /** note: what a * part is (戈*), from components.json `d`. */
  parts: { part: string; keyword: string; isKanji: boolean; note?: string }[];
  frequency?: KanjiInfoFrequency;
  phonetic?: {
    phonetic: string;
    sound: string[];
    keyword: string;
    isKanji: boolean;
  };
  mainVocab?: {
    first: KanjiWordDetails;
    second?: KanjiWordDetails;
  };
};

export type KanjiVocabCacheType = Record<
  string,
  { meaning: string; parts: string[][] }
>;
