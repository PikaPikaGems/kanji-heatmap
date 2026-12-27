/**
 * Whether a key was pressed inside a dialog or popover on top of the screen.
 * The games' keys listen on the window (Enter is Continue), so they skip
 * these: the key belongs to the overlay. Drawers don't count, as the games
 * show their answers, and their Continue button, in one.
 */
export const isInOverlay = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest('[role="dialog"]:not([data-vaul-drawer])') != null;
