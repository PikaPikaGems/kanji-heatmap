import { useContext } from "react";
import { JLPTListItems } from "@/lib/jlpt";
import { JouyouGradeListItems, toJouyouGrade } from "@/lib/jouyou-grade";
import { freqCategoryCn, getFreqCategory } from "@/lib/freq/freq-category";
import { freqMap } from "@/lib/options/options-label-maps";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import { useDeferredItemSettings } from "@/providers/item-settings-hooks";
import { useBgSrc } from "@/hooks/routing-hooks";
import {
  useBookmarkedKanji,
  useReviewingKanji,
} from "@/lib/engine/use-kanji-sets";
import {
  BorderColorMeaning,
  ItemSettings,
  TileStyle,
} from "@/lib/settings/settings";
import { JLTPTtypes } from "@/lib/jlpt";
import { TileColorContext } from "./tile-color-context";
import { cnHatched } from "@/lib/generic-cn";

// Shape (corners, border widths) comes from the tile style below.
const baseCn = `animate-fade-in-fast h-95 w-full p-1.5 text-2xl ml-1 bg-opacity-100 z-0 hover:border-neon-accent transition-all transition-discrete duration-500`;
export const loadingCn = `${baseCn} rounded-lg border-4 animate-pulse duration-1000 h-full !bg-lime-400 !border-3 border-white dark:border-black`;

/**
 * Each tile style's shape, per card type (User Preferences → Kanji Tiles).
 * Every style keeps a border, because its color can carry meaning (JLPT,
 * grade, study status). Genkō's guide lines are added in useItemBtnCn.
 */
export const TILE_STYLE_CN: Record<
  TileStyle,
  { compact: string; expanded: string }
> = {
  classic: { compact: "rounded-lg border-4", expanded: "rounded-lg border-8" },
  soft: {
    compact: "rounded-2xl border-2 shadow-sm",
    expanded: "rounded-3xl border-2 shadow-md",
  },
  // The practice buttons' thick bottom edge that presses in.
  chunky: {
    compact:
      "rounded-xl border-2 border-b-[5px] active:translate-y-[3px] active:border-b-2 active:duration-75",
    expanded:
      "rounded-2xl border-2 border-b-[6px] active:translate-y-[3px] active:border-b-2 active:duration-75",
  },
  // Writing-practice paper: square cell with a dashed center cross.
  genko: { compact: "rounded-sm border-2", expanded: "rounded-sm border-2" },
  minimal: {
    compact: "rounded-md border-0 border-b-4",
    expanded: "rounded-md border-0 border-b-4",
  },
};

export const TILE_STYLE_LABELS: Record<TileStyle, string> = {
  classic: "Classic",
  soft: "Soft",
  chunky: "Chunky",
  genko: "Genkō",
  minimal: "Minimal",
};

export const useTileStyle = () => useDeferredItemSettings().tileStyle;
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

/** `cardType` overrides the setting, for tiles that always show details. */
export const useItemBtnCn = (
  kanji: string,
  cardType?: ItemSettings["cardType"]
) => {
  const getInfo = useGetKanjiInfoFn();
  const bookmarks = useBookmarkedKanji();
  const reviewing = useReviewingKanji();
  const bgSrc = useBgSrc();
  const settings = useDeferredItemSettings();
  const { borderColorMeaning, tileStyle } = settings;
  const itemType = cardType ?? settings.cardType;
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
  const shapeCn = TILE_STYLE_CN[tileStyle][itemType];
  const btnCnRaw = `${baseCn} ${shapeCn} ${border} ${bgColor} ${textColor}${tileColor?.dimmed ? hatchedCn : ""}`;

  if (itemType === "compact") {
    // Hatching and the guides are both background images: hatching wins.
    const guidesCn =
      tileStyle === "genko" && !tileColor?.dimmed ? " tile-genko-guides" : "";
    return `${btnCnRaw} kanji-font${guidesCn}`;
  }
  return `${btnCnRaw} flex flex-col justify-center items-center`;
};
