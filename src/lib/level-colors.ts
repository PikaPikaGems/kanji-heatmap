/**
 * The colors that show how basic or advanced a level is, for JLPT levels,
 * Jouyou grades and the leveled word tags. Each class reads a CSS variable
 * (src/level-colors.css), so the color set picked in User Preferences →
 * Presentation → "Level Colors" restyles them all.
 *
 * - cn: a dot or a fill
 * - cnBorder: a kanji tile border
 * - cnTint: a word tag's border and background when "Color-tint word tags"
 *   is on
 */
type LevelColorClasses = { cn: string; cnBorder: string; cnTint: string };

/** The word tags' colors, named after the Modern set's. */
export const LEVEL_COLORS = {
  mint: {
    cn: "bg-level-mint",
    cnBorder: "border-level-mint",
    cnTint: "border-level-mint bg-level-mint/15",
  },
  green: {
    cn: "bg-level-green",
    cnBorder: "border-level-green",
    cnTint: "border-level-green bg-level-green/15",
  },
  royalBlue: {
    cn: "bg-level-royal-blue",
    cnBorder: "border-level-royal-blue",
    cnTint: "border-level-royal-blue bg-level-royal-blue/15",
  },
  skyBlue: {
    cn: "bg-level-sky-blue",
    cnBorder: "border-level-sky-blue",
    cnTint: "border-level-sky-blue bg-level-sky-blue/15",
  },
  violet: {
    cn: "bg-level-violet",
    cnBorder: "border-level-violet",
    cnTint: "border-level-violet bg-level-violet/15",
  },
  pink: {
    cn: "bg-level-pink",
    cnBorder: "border-level-pink",
    cnTint: "border-level-pink bg-level-pink/15",
  },
  rust: {
    cn: "bg-level-rust",
    cnBorder: "border-level-rust",
    cnTint: "border-level-rust bg-level-rust/15",
  },
  gray: {
    cn: "bg-level-gray",
    cnBorder: "border-level-gray",
    cnTint: "border-level-gray bg-level-gray/15",
  },
} as const satisfies Record<string, LevelColorClasses>;

export type LevelColor = keyof typeof LEVEL_COLORS;

/** The JLPT levels' colors. */
export const JLPT_LEVEL_COLORS = {
  n5: {
    cn: "bg-level-jlpt-n5",
    cnBorder: "border-level-jlpt-n5",
    cnTint: "border-level-jlpt-n5 bg-level-jlpt-n5/15",
  },
  n4: {
    cn: "bg-level-jlpt-n4",
    cnBorder: "border-level-jlpt-n4",
    cnTint: "border-level-jlpt-n4 bg-level-jlpt-n4/15",
  },
  n3: {
    cn: "bg-level-jlpt-n3",
    cnBorder: "border-level-jlpt-n3",
    cnTint: "border-level-jlpt-n3 bg-level-jlpt-n3/15",
  },
  n2: {
    cn: "bg-level-jlpt-n2",
    cnBorder: "border-level-jlpt-n2",
    cnTint: "border-level-jlpt-n2 bg-level-jlpt-n2/15",
  },
  n1: {
    cn: "bg-level-jlpt-n1",
    cnBorder: "border-level-jlpt-n1",
    cnTint: "border-level-jlpt-n1 bg-level-jlpt-n1/15",
  },
  none: {
    cn: "bg-level-jlpt-none",
    cnBorder: "border-level-jlpt-none",
    cnTint: "border-level-jlpt-none bg-level-jlpt-none/15",
  },
} as const satisfies Record<string, LevelColorClasses>;

/** The Jouyou grades' colors (-1: not in Jouyou). */
export const GRADE_LEVEL_COLORS = {
  1: { cn: "bg-level-grade-1", cnBorder: "border-level-grade-1" },
  2: { cn: "bg-level-grade-2", cnBorder: "border-level-grade-2" },
  3: { cn: "bg-level-grade-3", cnBorder: "border-level-grade-3" },
  4: { cn: "bg-level-grade-4", cnBorder: "border-level-grade-4" },
  5: { cn: "bg-level-grade-5", cnBorder: "border-level-grade-5" },
  6: { cn: "bg-level-grade-6", cnBorder: "border-level-grade-6" },
  9: { cn: "bg-level-grade-9", cnBorder: "border-level-grade-9" },
  [-1]: { cn: "bg-level-grade-none", cnBorder: "border-level-grade-none" },
} as const;
