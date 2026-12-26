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
  "glyphs",
  "scott-parts",
  "handwriting",
  "handwriting-alt",
  "handwriting-alt-2",
] as const;

export type SearchType = (typeof SEARCH_TYPE_ARR)[number];

/** The glyph settings that change the results, so the URL keeps them too. */
export const GLYPH_SEARCH_OPTION_ARR = [
  "directPartsOnly",
  "variantsMatchOriginal",
] as const;

/** "glyphs" search only. An absent option is off. */
export type GlyphSearchOptions = {
  /**
   * Match a kanji by the parts it splits into, not by the parts inside those.
   */
  directPartsOnly?: boolean;
  /** A variant also finds the kanji of the glyph it varies (食*: 食's too). */
  variantsMatchOriginal?: boolean;
};

export type TextSearch = GlyphSearchOptions & {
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

export const TILE_EDGE_ARR = ["even", "bottom", "left"] as const;

/**
 * Which edge of the kanji tiles is thick (User Preferences → Kanji Tiles →
 * Accent edge). "even" draws every edge the same.
 */
export type TileEdge = (typeof TILE_EDGE_ARR)[number];

export const TILE_WIDTH_ARR = ["thin", "medium", "thick"] as const;

/** Border width of an "even" tile, or of the accent edge. */
export type TileWidth = (typeof TILE_WIDTH_ARR)[number];

export const TILE_OTHER_WIDTH_ARR = ["hairline", "thin"] as const;

/** Border width of the edges that are not the accent edge. */
export type TileOtherWidth = (typeof TILE_OTHER_WIDTH_ARR)[number];

export const TILE_CORNERS_ARR = ["small", "medium", "large"] as const;

/** How round the kanji tiles' corners are (User Preferences). */
export type TileCorners = (typeof TILE_CORNERS_ARR)[number];

export type ItemSettings = {
  cardType: "compact" | "expanded";
  borderColorMeaning: BorderColorMeaning;
  tileEdge: TileEdge;
  /** Every edge's width when tileEdge is "even". */
  tileEvenWidth: TileWidth;
  tileAccentWidth: TileWidth;
  tileOtherWidth: TileOtherWidth;
  tileCorners: TileCorners;
};

type TileShape = Pick<
  ItemSettings,
  "tileEdge" | "tileEvenWidth" | "tileAccentWidth" | "tileOtherWidth"
>;

/** What picking an accent edge sets: the best-looking widths for that edge. */
export const TILE_EDGE_DEFAULTS: Record<TileEdge, Partial<TileShape>> = {
  even: { tileEvenWidth: "medium" },
  bottom: { tileAccentWidth: "medium", tileOtherWidth: "thin" },
  left: { tileAccentWidth: "thin", tileOtherWidth: "hairline" },
};

/**
 * The tile styles saved before the accent edge settings, as those settings.
 * Read only to carry an old saved choice over.
 */
export const LEGACY_TILE_STYLES: Record<string, TileShape> = {
  classic: {
    tileEdge: "even",
    tileEvenWidth: "medium",
    tileAccentWidth: "medium",
    tileOtherWidth: "thin",
  },
  chunky: {
    tileEdge: "bottom",
    tileEvenWidth: "medium",
    tileAccentWidth: "medium",
    tileOtherWidth: "thin",
  },
  minimal: {
    tileEdge: "bottom",
    tileEvenWidth: "medium",
    tileAccentWidth: "thin",
    tileOtherWidth: "hairline",
  },
};
