/** Below Tailwind's `md` breakpoint the wide heatmaps scroll sideways. */
const SMALL_SCREEN_MAX_PX = 767;

/**
 * The Wide / Compact default: Compact when the screen is narrow the first time
 * the heatmap shows. A layout the user picks is stored and wins after that.
 */
export const defaultCompact = (): boolean =>
  typeof window !== "undefined" && window.innerWidth <= SMALL_SCREEN_MAX_PX;
