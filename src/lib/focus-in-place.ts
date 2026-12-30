/**
 * Focuses a text box without the page sliding.
 *
 * On every plain focus(), iOS scrolls the page to center the text box above
 * the keyboard, with an animation, even when the text box is already in view.
 * `preventScroll` turns that off. React's `autoFocus` can't pass it, so text
 * boxes that open the keyboard on a practice screen use this instead.
 */
export const focusInPlace = (element: HTMLElement | null) => {
  element?.focus({ preventScroll: true });
};
