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
  TileStyle,
} from "@/lib/settings/settings";
import { JLTPTtypes } from "@/lib/jlpt";
import { TileColorContext } from "./tile-color-context";
import { cnHatched } from "@/lib/generic-cn";

// Corners and border widths come from the tile corners and style below.
const baseCn = `animate-fade-in-fast h-95 w-full p-1.5 text-2xl ml-1 bg-opacity-100 z-0 hover:border-neon-accent transition-all transition-discrete duration-500`;
export const loadingCn = `${baseCn} rounded-lg border-4 animate-pulse duration-1000 h-full !bg-lime-400 !border-3 border-white dark:border-black`;

/**
 * Each tile style's borders, per card type (User Preferences → Kanji Tiles → Style).
 * Every style keeps a border, because its color can carry meaning (JLPT,
 * grade, study status).
 */
export const TILE_STYLE_CN: Record<
  TileStyle,
  { compact: string; expanded: string }
> = {
  classic: { compact: "border-4", expanded: "border-8" },
  // The practice buttons' thick bottom edge that presses in. The padding
  // makes up the difference to Classic's borders, so it is Classic's size.
  chunky: {
    compact:
      "border-[3px] border-b-[7px] pt-1 px-[7px] active:translate-y-[4px] active:border-b-[3px] active:duration-75",
    expanded:
      "border-[5px] border-b-[10px] pt-[7px] px-[9px] active:translate-y-[5px] active:border-b-[5px] active:duration-75",
  },
  // Only a bottom bar: the padding stands in for the missing top and side
  // borders (base p-1.5 plus Classic's width), so it is Classic's size.
  minimal: {
    compact: "border-0 border-b-4 pt-2.5 px-2.5",
    expanded: "border-0 border-b-8 pt-3.5 px-3.5",
  },
};

export const TILE_STYLE_LABELS: Record<TileStyle, string> = {
  classic: "Classic",
  chunky: "Chunky",
  minimal: "Minimal",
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

/**
 * Minimal's bottom corners: the roundness plus the bar's width (4px compact,
 * 8px expanded), so the bar's top edge still curves like the tile's top.
 */
const MINIMAL_BOTTOM_CORNERS_CN: Record<
  TileCorners,
  { compact: string; expanded: string }
> = {
  small: { compact: "rounded-b-xl", expanded: "rounded-b-2xl" },
  medium: { compact: "rounded-b-2xl", expanded: "rounded-b-3xl" },
  large: { compact: "rounded-b-[20px]", expanded: "rounded-b-[40px]" },
};

export const TILE_CORNERS_LABELS: Record<TileCorners, string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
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
 * and the User Preferences tiles that preview a style or roundness.
 */
export const useItemBtnCn = (
  kanji: string,
  overrides?: Partial<
    Pick<ItemSettings, "cardType" | "tileStyle" | "tileCorners">
  >
) => {
  const getInfo = useGetKanjiInfoFn();
  const bookmarks = useBookmarkedKanji();
  const reviewing = useReviewingKanji();
  const bgSrc = useBgSrc();
  const settings = { ...useDeferredItemSettings(), ...overrides };
  const { borderColorMeaning, tileStyle, tileCorners } = settings;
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
  // A style saved before it was removed falls back to the default.
  const styleCn = (TILE_STYLE_CN[tileStyle] ??
    TILE_STYLE_CN[defaultItemSettingsValue.tileStyle])[itemType];
  const cornersCn = (TILE_CORNERS_CN[tileCorners] ??
    TILE_CORNERS_CN[defaultItemSettingsValue.tileCorners])[itemType];
  const minimalCn =
    tileStyle === "minimal"
      ? ` ${(MINIMAL_BOTTOM_CORNERS_CN[tileCorners] ?? MINIMAL_BOTTOM_CORNERS_CN[defaultItemSettingsValue.tileCorners])[itemType]}`
      : "";
  const shapeCn = `${styleCn} ${cornersCn}${minimalCn}`;
  const btnCnRaw = `${baseCn} ${shapeCn} ${border} ${bgColor} ${textColor}${tileColor?.dimmed ? hatchedCn : ""}`;

  return itemType === "compact"
    ? `${btnCnRaw} kanji-font`
    : `${btnCnRaw} flex flex-col justify-center items-center`;
};
