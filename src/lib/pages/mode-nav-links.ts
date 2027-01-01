import type { CardType } from "engine-contract";
import { ALL_CARD_TYPES } from "@/lib/engine/card-types";
import { useEngineState } from "@/lib/engine/engine";
import type { DueCounts } from "@/lib/engine/use-due-count";
import {
  editBookmarksPageMeta,
  editReviewPilePageMeta,
  masteryPageMeta,
  type NavLinkSection,
} from "@/lib/pages/nav-links";
import {
  readingMastery2PageMeta,
  readingMasteryPageMeta,
  writingMasteryPageMeta,
} from "@/lib/pages/practice-pages";

/** The mastery game that reviews each card type. */
export const MASTERY_GAME_HREFS: Record<CardType, string> = {
  writing: writingMasteryPageMeta.href,
  reading: readingMasteryPageMeta.href,
  secondaryReading: readingMastery2PageMeta.href,
};

const MASTERY_HREFS: ReadonlySet<string> = new Set([
  masteryPageMeta.href,
  ...Object.values(MASTERY_GAME_HREFS),
  editBookmarksPageMeta.href,
  editReviewPilePageMeta.href,
]);

/**
 * Drops the mastery links (Visualize, Reading I / II, Writing, Edit
 * Bookmarks, Edit Review Pile) when this build has no study engine, and any
 * section that leaves empty (so "Kanji Mastery" disappears with them);
 * nav-links.ts itself stays static.
 */
export const useVisibleNavSections = (
  sections: NavLinkSection[]
): NavLinkSection[] => {
  const engine = useEngineState();
  if (engine.status === "unavailable" && engine.reason === "not-included") {
    return sections
      .map((section) => ({
        ...section,
        links: section.links.filter((link) => !MASTERY_HREFS.has(link.href)),
      }))
      .filter((section) => section.links.length > 0);
  }
  return sections;
};

/** Mastery links whose card type has reviews due (they get the due dot). */
export const dueNavHrefs = (counts: DueCounts | null): ReadonlySet<string> => {
  if (!counts) return new Set();
  return new Set(
    ALL_CARD_TYPES.filter((cardType) => counts[cardType] > 0).map(
      (cardType) => MASTERY_GAME_HREFS[cardType]
    )
  );
};
