import {
  Bookmark,
  ChartSpline,
  Eye,
  EyeDashed,
  Flame,
  Keyboard,
  Layers,
  LayoutDashboard,
  PencilLine,
  PenLine,
  Puzzle,
  ScanEye,
  SearchIcon,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import {
  extraWordsPageMeta,
  fillTheKanjiPageMeta,
  productionPracticePageMeta,
  readingMastery2PageMeta,
  readingMasteryPageMeta,
  recognitionPractice2PageMeta,
  recognitionPracticePageMeta,
  speedKatakanaPageMeta,
  writingMasteryPageMeta,
} from "@/lib/pages/practice-pages";

/**
 * Each game's icon. The menus (sidebar, practice FAB) and the dashboard all
 * read them from here, so a game looks the same everywhere.
 */
export const GAME_ICONS = {
  fillTheKanji: Puzzle,
  speedKatakana: Keyboard,
  writingPractice: PenLine,
  readingPractice: Eye,
  extraWords: EyeDashed,
  writingMastery: PencilLine,
  readingMastery: ScanEye,
} as const;

export type NavLinkIcon = ComponentType<
  SVGProps<SVGSVGElement> & { className?: string }
>;

export type NavLinkItem = {
  href: string;
  title: string;
  description: string;
  Icon: NavLinkIcon;
  /** The full name when `title` is short, e.g. "Writing" under "Practice". */
  ariaLabel?: string;
  /** In brackets after a `quiet` link's title, e.g. "Edit Bookmarks (50)". */
  count?: number;
  /** Small underlined text without a box, in one row under the section's other links. */
  quiet?: boolean;
  /** A `quiet` link that opens its page with the shared search text cleared. */
  clearsSearchText?: boolean;
};

/** A group of menu links under an optional small heading. */
export type NavLinkSection = {
  heading?: string;
  /** Appends a ⭐️ after the heading (the section needs the study engine). */
  starred?: boolean;
  links: NavLinkItem[];
};

export const exploreKanjiPageMeta = {
  href: "/",
  title: "Explore Kanji",
  emoji: "🔍",
  description: "Advanced search, sort, filter, and usage visualization tool",
} as const;

export const cumUseGraphPageMeta = {
  href: "/cumulative-use-graph",
  title: "Cumulative Use Graph",
  description: "Inspect kanji usage vs rank trends",
} as const;

export const dashboardPageMeta = {
  href: "/dashboard",
  title: "Dashboard",
  description: "Activity stats, calendar, and progress breakdowns",
} as const;

export const masteryPageMeta = {
  href: "/mastery",
  title: "Visualize Mastery",
  emoji: "🔥",
  description: "See how well you know each kanji",
} as const;

export const editBookmarksPageMeta = {
  href: "/bookmarks/edit",
  title: "Edit Bookmarks",
  emoji: "🔖",
  description: "Tap kanji to add or remove bookmarks",
} as const;

export const editReviewPilePageMeta = {
  href: "/review-pile/edit",
  title: "Edit Review Pile",
  emoji: "📚",
  description: "Tap kanji to add or remove them from your review pile",
} as const;

/** Bottom floating island tabs (Dashboard / Explore / Mastery). */
export const floatingIslandNavLinks: NavLinkItem[] = [
  { ...dashboardPageMeta, Icon: LayoutDashboard },
  { ...exploreKanjiPageMeta, Icon: SearchIcon },
  { ...masteryPageMeta, Icon: Flame },
];

// Menu entries (sidebar + practice FAB). The mastery links carry no star of
// their own; their "Kanji Mastery" heading (or "Mastery" column) does.
const writingPracticeNavLink: NavLinkItem = {
  ...productionPracticePageMeta,
  Icon: GAME_ICONS.writingPractice,
};
const readingPracticeNavLink: NavLinkItem = {
  ...recognitionPracticePageMeta,
  Icon: GAME_ICONS.readingPractice,
};
const readingPractice2NavLink: NavLinkItem = {
  ...recognitionPractice2PageMeta,
  Icon: GAME_ICONS.readingPractice,
};
const writingMasteryNavLink: NavLinkItem = {
  ...writingMasteryPageMeta,
  Icon: GAME_ICONS.writingMastery,
};
const readingMasteryNavLink: NavLinkItem = {
  ...readingMasteryPageMeta,
  Icon: GAME_ICONS.readingMastery,
};
const readingMastery2NavLink: NavLinkItem = {
  ...readingMastery2PageMeta,
  Icon: GAME_ICONS.readingMastery,
};

const fillTheKanjiNavLink: NavLinkItem = {
  ...fillTheKanjiPageMeta,
  Icon: GAME_ICONS.fillTheKanji,
};
const speedKatakanaNavLink: NavLinkItem = {
  ...speedKatakanaPageMeta,
  Icon: GAME_ICONS.speedKatakana,
};
const extraWordsNavLink: NavLinkItem = {
  ...extraWordsPageMeta,
  Icon: GAME_ICONS.extraWords,
};

/** The games with no mastery version: Fill in the Kanji, Speed Katakana, Extra Words. */
export const moreGamesNavLinks: NavLinkItem[] = [
  fillTheKanjiNavLink,
  speedKatakanaNavLink,
  extraWordsNavLink,
];

const practiceGamesSection: NavLinkSection = {
  heading: "Practice Games",
  links: [
    fillTheKanjiNavLink,
    speedKatakanaNavLink,
    writingPracticeNavLink,
    readingPracticeNavLink,
    readingPractice2NavLink,
    extraWordsNavLink,
  ],
};

/** A link titled by its skill alone; its column heading names the mode. */
const skillLink = (item: NavLinkItem, skill: string): NavLinkItem => ({
  ...item,
  title: skill,
  ariaLabel: item.title,
});

/**
 * The practice FAB's two columns, Mastery ⭐️ and Practice, each with a
 * button per skill. The skill names match the dashboard heatmap's
 * checkboxes.
 */
export const practiceFabColumns: NavLinkSection[] = [
  {
    heading: "Mastery",
    starred: true,
    links: [
      skillLink(writingMasteryNavLink, "Writing"),
      skillLink(readingMasteryNavLink, "Reading I"),
      skillLink(readingMastery2NavLink, "Reading II"),
    ],
  },
  {
    heading: "Practice",
    links: [
      skillLink(writingPracticeNavLink, "Writing"),
      skillLink(readingPracticeNavLink, "Reading I"),
      skillLink(readingPractice2NavLink, "Reading II"),
    ],
  },
];

/** Primary destinations in the header drawer. */
export const headerNavSections: NavLinkSection[] = [
  {
    heading: "Explore & Insights",
    links: [
      { ...exploreKanjiPageMeta, Icon: SearchIcon },
      { ...dashboardPageMeta, Icon: LayoutDashboard },
      { ...cumUseGraphPageMeta, Icon: ChartSpline, quiet: true },
    ],
  },
  {
    heading: "Kanji Mastery",
    starred: true,
    links: [
      { ...masteryPageMeta, Icon: Flame },
      writingMasteryNavLink,
      readingMasteryNavLink,
      readingMastery2NavLink,
      { ...editBookmarksPageMeta, Icon: Bookmark, quiet: true },
      {
        ...editReviewPilePageMeta,
        // Short, so it fits next to Edit Bookmarks.
        title: "Edit Pile",
        ariaLabel: editReviewPilePageMeta.title,
        Icon: Layers,
        quiet: true,
        clearsSearchText: true,
      },
    ],
  },
  practiceGamesSection,
];
