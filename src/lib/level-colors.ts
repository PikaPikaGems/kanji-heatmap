/**
 * The colors that show how basic or advanced a level is, shared by JLPT,
 * Jouyou grade and the leveled word tags. Each color is never lime or cyan:
 * those already mean "Bookmarked & Reviewing" and the neon accent.
 *
 * - cn: a dot or a fill
 * - cnBorder: a kanji tile border
 * - cnTint: a word tag's border and background when "Color-tint word tags"
 *   is on
 * - color: the color's name, for screen readers
 */
export const LEVEL_COLORS = {
  mint: {
    cn: "bg-emerald-300",
    cnBorder: "border-emerald-300",
    cnTint: "border-emerald-300 bg-emerald-300/15",
    color: "mint",
  },
  green: {
    cn: "bg-green-700",
    cnBorder: "border-green-700",
    cnTint: "border-green-700 bg-green-700/15",
    color: "green",
  },
  royalBlue: {
    cn: "bg-blue-500",
    cnBorder: "border-blue-500",
    cnTint: "border-blue-500 bg-blue-500/15",
    color: "royal blue",
  },
  skyBlue: {
    cn: "bg-sky-400",
    cnBorder: "border-sky-400",
    cnTint: "border-sky-400 bg-sky-400/15",
    color: "sky blue",
  },
  violet: {
    cn: "bg-violet-400",
    cnBorder: "border-violet-400",
    cnTint: "border-violet-400 bg-violet-400/15",
    color: "violet",
  },
  pink: {
    cn: "bg-pink-500",
    cnBorder: "border-pink-500",
    cnTint: "border-pink-500 bg-pink-500/15",
    color: "pink",
  },
  rust: {
    cn: "bg-rust",
    cnBorder: "border-rust",
    cnTint: "border-rust bg-rust/15",
    color: "rust",
  },
  gray: {
    cn: "bg-gray-400",
    cnBorder: "border-gray-400",
    cnTint: "border-gray-400 bg-gray-400/15",
    color: "gray",
  },
} as const;

export type LevelColor = keyof typeof LEVEL_COLORS;
