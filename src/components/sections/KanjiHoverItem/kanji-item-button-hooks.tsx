import { useContext } from "react";
import { JLPTListItems } from "@/lib/jlpt";
import { JouyouGradeListItems, toJouyouGrade } from "@/lib/jouyou-grade";
import { freqCategoryCn, getFreqCategory } from "@/lib/freq/freq-category";
import { freqMap } from "@/lib/options/options-label-maps";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import {
  defaultItemSettingsValue,
  useDeferredItemSettings,
} from "@/providers/item-settings-hooks";
import { useBgSrc } from "@/hooks/routing-hooks";
import {
  useBookmarkedKanji,
  useReviewingKanji,
} from "@/lib/engine/use-kanji-sets";
import {
  BorderColorMeaning,
  ItemSettings,
  TileCorners,
  TileEdge,
  TileOtherWidth,
  TileWidth,
} from "@/lib/settings/settings";
import { JLTPTtypes } from "@/lib/jlpt";
import { TileColorContext } from "./tile-color-context";
import { cnHatched } from "@/lib/generic-cn";

// Corners, border widths and padding come from the tile settings below.
const baseCn = `animate-fade-in-fast h-95 w-full text-2xl ml-1 bg-opacity-100 z-0 hover:border-neon-accent transition-all transition-discrete duration-500`;
export const loadingCn = `${baseCn} p-1.5 rounded-lg border-4 animate-pulse duration-1000 h-full !bg-lime-400 !border-3 border-white dark:border-black`;

type CardType = ItemSettings["cardType"];

/*
 * Every combination keeps one outer size: border plus padding is 10px a side
 * on compact tiles and 14px on expanded ones (Classic: p-1.5 and border-4 or
 * border-8). A bottom accent has 6px of padding (p-1.5) above it, and the
 * side opposite it takes up the rest (a left accent: see ACCENT_EDGE_CN).
 */

/** Edge widths when every edge is the same ("even"). */
const EVEN_CN: Record<TileWidth, Record<CardType, string>> = {
  thin: { compact: "border-[3px] p-[7px]", expanded: "border-[5px] p-[9px]" },
  medium: { compact: "border-4 p-1.5", expanded: "border-8 p-1.5" },
  thick: { compact: "border-[6px] p-1", expanded: "border-[11px] p-[3px]" },
};

/** The accent edge's width, as --tile-accent. */
const ACCENT_WIDTH_CN: Record<TileWidth, Record<CardType, string>> = {
  thin: { compact: "[--tile-accent:6px]", expanded: "[--tile-accent:8px]" },
  medium: { compact: "[--tile-accent:8px]", expanded: "[--tile-accent:11px]" },
  thick: { compact: "[--tile-accent:10px]", expanded: "[--tile-accent:14px]" },
};

/**
 * The other edges' width, as --tile-other, per accent width. Thin is about
 * 2.7-3.3x thinner than the accent and Medium about 2.3-2.5x, so the accent
 * always stands out. Half pixels where whole ones can't keep those ratios.
 * Accent plus other edge stays within the tile's padding (compact Thick can't
 * go past 4px).
 */
const OTHER_WIDTH_CN: Record<
  TileWidth,
  Record<TileOtherWidth, Record<CardType, string>>
> = {
  thin: {
    hairline: { compact: "[--tile-other:1px]", expanded: "[--tile-other:1px]" },
    thin: { compact: "[--tile-other:2px]", expanded: "[--tile-other:3px]" },
    medium: {
      compact: "[--tile-other:2.5px]",
      expanded: "[--tile-other:3.5px]",
    },
  },
  medium: {
    hairline: { compact: "[--tile-other:1px]", expanded: "[--tile-other:1px]" },
    thin: { compact: "[--tile-other:3px]", expanded: "[--tile-other:4px]" },
    medium: {
      compact: "[--tile-other:3.5px]",
      expanded: "[--tile-other:4.5px]",
    },
  },
  thick: {
    hairline: { compact: "[--tile-other:1px]", expanded: "[--tile-other:1px]" },
    thin: { compact: "[--tile-other:3px]", expanded: "[--tile-other:5px]" },
    medium: { compact: "[--tile-other:4px]", expanded: "[--tile-other:6px]" },
  },
};

/**
 * Borders and padding per accent edge, from --tile-accent and --tile-other.
 * A bottom edge presses in like the practice buttons; the others shrink.
 * A left edge keeps the content centered: the padding beside it (--tile-pl,
 * at least 2px) shrinks as the accent grows, and the right side takes the rest.
 */
const ACCENT_EDGE_CN: Record<
  Exclude<TileEdge, "even">,
  Record<CardType, string>
> = {
  bottom: {
    compact:
      "border-[length:var(--tile-other)] border-b-[length:var(--tile-accent)] px-[calc(10px_-_var(--tile-other))] pt-[calc(14px_-_var(--tile-other)_-_var(--tile-accent))] pb-1.5 active:translate-y-[calc(var(--tile-accent)_-_var(--tile-other))] active:border-b-[length:var(--tile-other)] active:duration-75",
    expanded:
      "border-[length:var(--tile-other)] border-b-[length:var(--tile-accent)] px-[calc(14px_-_var(--tile-other))] pt-[calc(22px_-_var(--tile-other)_-_var(--tile-accent))] pb-1.5 active:translate-y-[calc(var(--tile-accent)_-_var(--tile-other))] active:border-b-[length:var(--tile-other)] active:duration-75",
  },
  left: {
    compact:
      "border-[length:var(--tile-other)] border-l-[length:var(--tile-accent)] py-[calc(10px_-_var(--tile-other))] [--tile-pl:max(2px,calc(10px_-_var(--tile-accent)))] pl-[var(--tile-pl)] pr-[calc(20px_-_var(--tile-accent)_-_var(--tile-other)_-_var(--tile-pl))] active:scale-95 active:duration-75",
    expanded:
      "border-[length:var(--tile-other)] border-l-[length:var(--tile-accent)] py-[calc(14px_-_var(--tile-other))] [--tile-pl:max(2px,calc(14px_-_var(--tile-accent)))] pl-[var(--tile-pl)] pr-[calc(28px_-_var(--tile-accent)_-_var(--tile-other)_-_var(--tile-pl))] active:scale-95 active:duration-75",
  },
};

/** Borders and padding for the tile settings, at one card type. */
const getShapeBorderCn = (
  settings: Pick<
    ItemSettings,
    "tileEdge" | "tileEvenWidth" | "tileAccentWidth" | "tileOtherWidth"
  >,
  cardType: CardType
): string => {
  const pick = <K extends string>(
    table: Record<K, Record<CardType, string>>,
    key: K,
    fallback: K
  ) => (table[key] ?? table[fallback])[cardType];
  const defaults = defaultItemSettingsValue;

  if (settings.tileEdge === "even") {
    return `${pick(EVEN_CN, settings.tileEvenWidth, defaults.tileEvenWidth)} active:scale-95 active:duration-75`;
  }
  // A value saved before it was removed falls back to the default.
  const edge = settings.tileEdge === "left" ? "left" : "bottom";
  return [
    pick(ACCENT_EDGE_CN, edge, "bottom"),
    pick(ACCENT_WIDTH_CN, settings.tileAccentWidth, defaults.tileAccentWidth),
    pick(
      OTHER_WIDTH_CN[settings.tileAccentWidth] ??
        OTHER_WIDTH_CN[defaults.tileAccentWidth],
      settings.tileOtherWidth,
      defaults.tileOtherWidth
    ),
  ].join(" ");
};

/** Corner roundness per card type (User Preferences → Kanji Tiles → Roundness). */
export const TILE_CORNERS_CN: Record<
  TileCorners,
  { compact: string; expanded: string }
> = {
  small: { compact: "rounded-lg", expanded: "rounded-lg" },
  medium: { compact: "rounded-xl", expanded: "rounded-2xl" },
  large: { compact: "rounded-2xl", expanded: "rounded-[2rem]" },
};

export const ellipsisCn =
  "!text-ellipsis !text-nowrap !w-24 !overflow-hidden !whitespace-nowrap";

export const useItemType = () => {
  const itemSettings = useDeferredItemSettings();
  return itemSettings.cardType;
};

const getStudyStatusBorderCn = (
  isBookmarked: boolean,
  isReviewing: boolean
): string | null => {
  if (isBookmarked && isReviewing) return "border-lime-500";
  if (isBookmarked) return "border-green-500";
  if (isReviewing) return "border-foreground";
  return null;
};

const getBorderCn = (
  borderColorMeaning: BorderColorMeaning,
  jlpt: JLTPTtypes,
  grade: number | undefined,
  isBookmarked: boolean,
  isReviewing: boolean,
  dontIncludeFreq: boolean,
  freqRankCategory: number
): string => {
  const fallback =
    dontIncludeFreq === false || freqRankCategory === 0
      ? "border-black border-opacity-10 dark:border-white dark:border-opacity-10"
      : `border-theme-color-with-opacity-${25 * freqRankCategory}`;

  if (borderColorMeaning === "jlpt") return JLPTListItems[jlpt].cnBorder;
  if (borderColorMeaning === "grade") {
    return JouyouGradeListItems[toJouyouGrade(grade)].cnBorder;
  }
  if (borderColorMeaning === "study-status") {
    return getStudyStatusBorderCn(isBookmarked, isReviewing) ?? fallback;
  }
  return fallback;
};

/**
 * `overrides` replace the saved settings: tiles that always show details,
 * and the User Preferences tiles that preview other tile settings.
 */
export const useItemBtnCn = (
  kanji: string,
  overrides?: Partial<
    Pick<
      ItemSettings,
      | "cardType"
      | "tileEdge"
      | "tileEvenWidth"
      | "tileAccentWidth"
      | "tileOtherWidth"
      | "tileCorners"
    >
  >
) => {
  const getInfo = useGetKanjiInfoFn();
  const bookmarks = useBookmarkedKanji();
  const reviewing = useReviewingKanji();
  const bgSrc = useBgSrc();
  const settings = { ...useDeferredItemSettings(), ...overrides };
  const { borderColorMeaning, tileCorners } = settings;
  const itemType = settings.cardType;
  const tileColor = useContext(TileColorContext)?.(kanji);

  const kanjiInfo = getInfo?.(kanji);

  if (kanji.length === 0) {
    return loadingCn;
  }
  const freqType =
    bgSrc == null || bgSrc == "none" ? "none" : (freqMap[bgSrc] ?? "none");
  const dontIncludeFreq = freqType == "none";

  const freqData = kanjiInfo?.frequency;
  const freqRank =
    freqType !== "none"
      ? freqData
        ? freqData[freqType]
        : undefined
      : undefined;
  const freqRankCategory = getFreqCategory(freqRank);

  const textColor =
    tileColor?.textCn ??
    (dontIncludeFreq
      ? "text-black dark:text-white"
      : freqRankCategory > 3
        ? "text-white"
        : "dark:text-white text-gray-700");
  const jlpt = kanjiInfo?.jlpt ?? "none";

  const border = getBorderCn(
    borderColorMeaning,
    jlpt,
    kanjiInfo?.jouyouGrade,
    bookmarks.kanji.has(kanji),
    reviewing.kanji.has(kanji),
    dontIncludeFreq,
    freqRankCategory
  );

  const bgColor =
    tileColor?.bgCn ??
    (dontIncludeFreq
      ? ""
      : freqRankCategory === 0
        ? "bg-background"
        : freqCategoryCn[freqRankCategory]);

  // Hatched: diagonal stripes over the fill, with muted text and 75%
  // opacity, so a kanji with nothing to color still reads as a tile.
  const hatchedCn = ` ${cnHatched} !text-muted-foreground opacity-75`;
  const cornersCn = (TILE_CORNERS_CN[tileCorners] ??
    TILE_CORNERS_CN[defaultItemSettingsValue.tileCorners])[itemType];
  const shapeCn = `${getShapeBorderCn(settings, itemType)} ${cornersCn}`;
  const btnCnRaw = `${baseCn} ${shapeCn} ${border} ${bgColor} ${textColor}${tileColor?.dimmed ? hatchedCn : ""}`;

  return itemType === "compact"
    ? `${btnCnRaw} kanji-font`
    : `${btnCnRaw} flex flex-col justify-center items-center`;
};
