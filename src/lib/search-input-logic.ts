import { isKanji } from "@/lib/utils";
import { parseReadingQuery } from "@/lib/reading-query";
import { SearchType } from "@/lib/settings/settings";
import { SEARCH_TYPE_OPTIONS, translateMap } from "@/lib/search-input-maps";
import wanakana, { translateValue, hasKanji } from "@/lib/wanakana-adapter";

// Search types that open a drawer instead of accepting typed input.
export type DialogType =
  | "radicals"
  | "glyphs"
  | "scott-parts"
  | "handwriting"
  | "handwriting-alt"
  | "handwriting-alt-2";
const DIALOG_TYPES: DialogType[] = [
  "radicals",
  "glyphs",
  "scott-parts",
  "handwriting",
  "handwriting-alt",
  "handwriting-alt-2",
];
export const isDialogType = (type: SearchType): type is DialogType =>
  (DIALOG_TYPES as SearchType[]).includes(type);

export const stripToKanji = (text: string) =>
  text.split("").filter(isKanji).join("");

export const searchTypeLabel = (type: SearchType) =>
  SEARCH_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;

// Infer a search type from Japanese IME / typed input. Returns null when
// the script is ambiguous or gives no reason to switch.
export const inferSearchTypeFromText = (
  text: string,
  currentType: SearchType
): SearchType | null => {
  if (text.length === 0) {
    return null;
  }
  if (hasKanji(text)) {
    // Similar is intentionally kanji-based — keep it instead of jumping
    // to multi-kanji when IME confirms a kanji candidate.
    if (currentType === "similar") {
      return null;
    }
    return "multi-kanji";
  }
  if (wanakana.isKana(parseReadingQuery(text).reading)) {
    // 音読み and 訓読み take kana too: keep the narrower type that was picked.
    if (currentType === "onyomi" || currentType === "kunyomi") {
      return null;
    }
    return "readings";
  }
  // Multi-kanji expects Japanese characters — a roman word belongs in meanings.
  if (currentType === "multi-kanji" && wanakana.isRomaji(text)) {
    return "meanings";
  }
  return null;
};

// What ↓ / ↑ in the search box step through. Kanji only make sense in the
// kanji types, and Similar can't hold anything else, so they cycle apart.
const TEXT_TYPE_CYCLE: SearchType[] = [
  "keyword",
  "meanings",
  "readings",
  "onyomi",
  "kunyomi",
];
const KANJI_TYPE_CYCLE: SearchType[] = ["multi-kanji", "similar"];

/** The search type one step after (1) or before (-1) the current one. */
export const cycleSearchType = (
  text: string,
  currentType: SearchType,
  step: 1 | -1
): SearchType => {
  const cycle = hasKanji(text) ? KANJI_TYPE_CYCLE : TEXT_TYPE_CYCLE;
  const index = cycle.indexOf(currentType);
  // The current type isn't in this cycle: enter it at the matching end.
  if (index === -1) {
    return step === 1 ? cycle[0] : cycle[cycle.length - 1];
  }
  return cycle[(index + step + cycle.length) % cycle.length];
};

/**
 * The search text as it was typed, next to what the field shows for it.
 * Converting to kana and back loses letters (love → ぉゔぇ → ovye), so
 * switching types converts from `original` instead.
 */
export type TypedText = { original: string; shown: string };

/**
 * What was originally typed for the text now in the field. The field's own
 * text when it no longer shows what we recorded (e.g. a search link).
 */
export const recallOriginal = (typed: TypedText, fieldText: string) =>
  // Trimmed: a settled search comes back without its outer spaces.
  typed.shown.trim() === fieldText.trim() ? typed.original.trim() : fieldText;

/**
 * The original after an edit: letters added at the end are added to it.
 * After any other edit (deleting, typing in the middle) the field's text is
 * the new original, since one kana can stand for several letters.
 */
export const originalAfterEdit = (
  typed: TypedText,
  fieldText: string
): string => {
  // Settling may have trimmed the field since `typed` was recorded.
  const { original, shown } = fieldText.startsWith(typed.shown)
    ? typed
    : { original: typed.original.trim(), shown: typed.shown.trim() };
  if (shown === "" || !fieldText.startsWith(shown)) {
    return fieldText;
  }
  return original + fieldText.slice(shown.length);
};

export type PasteResolution = {
  /** The full new field value after inserting the paste. */
  value: string;
  /** Caret position after the inserted text. */
  caret: number;
  nextType: SearchType;
  /** Announce the type switch to the user (only shown when the type changed). */
  announce: boolean;
};

/**
 * Decide what a paste should do: where the pasted text lands in the field,
 * which search type the pasted script implies, and whether to announce the
 * switch. Returns null when the paste should be ignored entirely.
 */
export const resolvePaste = ({
  pasted,
  currentValue,
  selectionStart,
  selectionEnd,
  searchType,
}: {
  pasted: string;
  currentValue: string;
  selectionStart: number;
  selectionEnd: number;
  searchType: SearchType;
}): PasteResolution | null => {
  const processedText = pasted.trim();

  if (processedText.length === 0) {
    // it's as if you didn't paste anything at all
    return null;
  }

  const insertAt = (insertion: string) => ({
    value: `${currentValue.slice(0, selectionStart)}${insertion}${currentValue.slice(selectionEnd)}`,
    caret: selectionStart + insertion.length,
  });

  if (hasKanji(processedText)) {
    if (searchType === "similar") {
      // Similar only wants kanji in the field — strip everything else.
      const kanjiOnly = stripToKanji(insertAt(processedText).value);
      return {
        value: kanjiOnly,
        caret: kanjiOnly.length,
        nextType: "similar",
        announce: false,
      };
    }

    return {
      ...insertAt(processedText),
      nextType: "multi-kanji",
      announce: true,
    };
  }

  // No kanji: auto-pick a search type from the pasted script.
  if (wanakana.isKana(parseReadingQuery(processedText).reading)) {
    return { ...insertAt(processedText), nextType: "readings", announce: true };
  }

  if (wanakana.isRomaji(processedText)) {
    const nextType: SearchType =
      searchType === "keyword" ? "keyword" : "meanings";
    const insertion = translateValue(processedText, translateMap[nextType]);
    return { ...insertAt(insertion), nextType, announce: true };
  }

  // Similar only takes kanji, so there is nothing to insert (々, 。).
  if (searchType === "similar") {
    return null;
  }

  // Mixed / ambiguous: keep current search type.
  const insertion = translateValue(processedText, translateMap[searchType]);
  return { ...insertAt(insertion), nextType: searchType, announce: false };
};
