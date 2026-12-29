import useKeyboardListener from "@/hooks/use-keyboard-listener";
import { isInOverlay } from "@/lib/is-in-overlay";
import { checkIfInputField } from "@/lib/utils";

/**
 * The practice games' listening keys: ! reads the current word or sentence
 * aloud, @ reads it slowly. Ignored while typing in a text field, and in a
 * dialog or popover on top.
 */
export const useSpeakKeys = ({
  speak,
  speakSlowly,
}: {
  speak: () => void;
  speakSlowly: () => void;
}) => {
  const onKey = (action: () => void) => (e: KeyboardEvent) => {
    if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (!target || checkIfInputField(target) || isInOverlay(target)) return;
    e.preventDefault();
    action();
  };

  useKeyboardListener({ "!": onKey(speak), "@": onKey(speakSlowly) });
};
