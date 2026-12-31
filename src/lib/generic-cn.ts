export const cnSquare =
  "rounded-sm border border-opacity-50 border-gray-500 dark:border-gray-600 dark:border-opacity-50";

export const cnTextLink =
  "underline hover:bg-neon-accent hover:text-black rounded-md p-1";

export const cnDottedUnderlineTrigger =
  "inline-flex items-center gap-1 leading-loose underline cursor-pointer decoration-dotted underline-offset-4 hover:bg-neon-accent hover:text-black px-1 rounded-lg";

/** The quietest text action, for the sidebar's install entry and edit links. */
export const cnSmallTextAction =
  "inline-flex items-center gap-1 text-xs leading-loose underline cursor-pointer decoration-dotted underline-offset-4 hover:text-neon-accent whitespace-nowrap";

/**
 * Diagonal stripes for "nothing to show here": /mastery tiles with nothing to
 * color, /review-pile/edit tiles that can't be added, and the progress table's "No 2nd word" cell.
 */
export const cnHatched =
  "bg-[repeating-linear-gradient(135deg,hsl(var(--foreground)/0.14)_0_2px,transparent_2px_8px)]";

/** The unfilled part of a bar: a gray that shows on white and on black. */
export const cnEmptyBar = "bg-foreground/15";

/** Section headings on practice start screens ("Kanji to include", "Batch"). */
export const cnSectionHeading =
  "text-xs font-bold tracking-wide uppercase text-muted-foreground";

export const themeColors = {
  pink: "#fb02a8",
  neonAccent: "#2effff",
  lime: "#a3e635",
};

/**
 * The one warning / error text color (warnings-bold-yellow.mdc). Change it
 * here to restyle every warning on the site.
 */
export const cnWarningTextColor = "text-yellow-600 dark:text-yellow-400";

/** Warning / error text: always bold, in the warning color. */
export const cnWarningText = `font-bold ${cnWarningTextColor}`;

/** The picked card in a User Preferences picker (Accent edge, Level Colors, ...). */
export const cnSelectedChoiceCard = "border-lime-500 bg-lime-500/10";
