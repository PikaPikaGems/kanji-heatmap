import { JLTPTtypes } from "../jlpt";
import { JouyouGradeType } from "../jouyou-grade";
import { FrequencyType, SortKey } from "../options/options-types";

export const SEARCH_TYPE_ARR = [
  "keyword",
  "meanings",
  "readings",
  "onyomi",
  "kunyomi",
  "multi-kanji",
  "similar",
  "radicals",
  "components",
  "handwriting",
  "handwriting-alt",
  "handwriting-alt-2",
] as const;

export type SearchType = (typeof SEARCH_TYPE_ARR)[number];

export type TextSearch = {
  type: SearchType;
  text: string;
};

export type FilterSettings = {
  strokeRange: { min: number; max: number };
  jlpt: JLTPTtypes[];
  jouyouGrade: JouyouGradeType[];
  freq: {
    source: FrequencyType;
    rankRange: { min: number; max: number };
  };
  /** Keep only kanji with a bookmarked representative (anchor) word. */
  bookmarkedOnly: boolean;
  /** Keep only kanji that have an assigned anchor word. */
  withAnchorWordsOnly: boolean;
};

export type SortSettings = {
  primary: SortKey;
  secondary: SortKey;
};

export type SearchSettings = {
  textSearch: TextSearch;
  filterSettings: FilterSettings;
  sortSettings: SortSettings;
};

export type BorderColorMeaning = "jlpt" | "study-status" | "grade" | "none";

export const TILE_STYLE_ARR = [
  "classic",
  "chunky",
  "chunkier",
  "minimal",
] as const;

/** How the kanji tiles on / and /mastery are drawn (User Preferences). */
export type TileStyle = (typeof TILE_STYLE_ARR)[number];

export const TILE_CORNERS_ARR = ["small", "medium", "large"] as const;

/** How round the kanji tiles' corners are (User Preferences). */
export type TileCorners = (typeof TILE_CORNERS_ARR)[number];

export type ItemSettings = {
  cardType: "compact" | "expanded";
  borderColorMeaning: BorderColorMeaning;
  tileStyle: TileStyle;
  tileCorners: TileCorners;
};
