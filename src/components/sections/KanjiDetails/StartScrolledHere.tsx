import { type ReactNode, useEffect, useRef } from "react";

const USER_INPUT_EVENTS = ["pointerdown", "wheel", "touchstart", "keydown"];

/**
 * Scrolls its content to the top of the scroll area when it first shows, and
 * keeps it there while things around it still load (the scroll area is too
 * short to reach it at first), until the user touches anything. Does nothing
 * unless `active`.
 */
export const StartScrolledHere = ({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  // Needed: scrolling the DOM as it changes size. No simpler way: nothing the
  // user does triggers it, and the sizes are only known after layout.
  useEffect(() => {
    const element = ref.current;
    const list = element?.parentElement;
    if (!active || !element || !list) return;

    // Its first call comes right away, before the first paint.
    const observer = new ResizeObserver(() =>
      element.scrollIntoView({ block: "start" })
    );
    observer.observe(list);

    const listeners = new AbortController();
    const stop = () => {
      observer.disconnect();
      listeners.abort();
    };
    for (const type of USER_INPUT_EVENTS) {
      window.addEventListener(type, stop, {
        capture: true,
        passive: true,
        signal: listeners.signal,
      });
    }
    return stop;
  }, [active]);

  return <div ref={ref}>{children}</div>;
};
