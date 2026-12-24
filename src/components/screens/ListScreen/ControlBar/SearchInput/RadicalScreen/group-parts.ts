import type { PartGroup } from "./PartGroups";

export type CountedPart = {
  part: string;
  /** How many kanji the search finds for it. */
  matches: number;
  /** null when unknown: sorts last. */
  strokes: number | null;
};

/** Each band's lowest count, highest band first. */
const BANDS: { min: number; label: string }[] = [
  { min: 50, label: "In 50+ kanji" },
  { min: 20, label: "In 20–49 kanji" },
  { min: 10, label: "In 10–19 kanji" },
  { min: 6, label: "In 6–9 kanji" },
  { min: 4, label: "In 4–5 kanji" },
  { min: 3, label: "In 3 kanji" },
  { min: 2, label: "In 2 kanji" },
  { min: 1, label: "In 1 kanji" },
];
const bandOf = (matches: number) =>
  BANDS.find((band) => matches >= band.min) ?? BANDS[BANDS.length - 1];

/** Inside a band, fewest strokes first, then most matches. */
export const groupByKanjiCount = (parts: CountedPart[]): PartGroup[] =>
  BANDS.map((band) => ({
    id: band.label,
    label: band.label,
    parts: parts
      .filter(({ matches }) => bandOf(matches) === band)
      .sort(
        (a, b) =>
          (a.strokes ?? Infinity) - (b.strokes ?? Infinity) ||
          b.matches - a.matches
      )
      .map(({ part }) => part),
  })).filter(({ parts }) => parts.length > 0);

/** One list without headings, in the order given. */
export const ungrouped = (parts: CountedPart[]): PartGroup[] => [
  { id: "all", label: null, parts: parts.map(({ part }) => part) },
];
