import { useEffect, useRef, useState } from "react";

/** Keep in step with .animate-deck-progress-fill in index.css. */
const COUNT_UP_MS = 900;

/**
 * Animates from `from` (default 0) up to `target` over COUNT_UP_MS on mount. A
 * new target continues from the number shown, instead of starting over.
 */
export const useCountUp = (target: number, from = 0) => {
  const [value, setValue] = useState(from);
  const shownRef = useRef(from);

  // Effect needed: requestAnimationFrame loop driving the count-up,
  // cancelled on unmount/target change.
  useEffect(() => {
    let frame = 0;
    const begin = shownRef.current;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / COUNT_UP_MS, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      shownRef.current = Math.round(begin + (target - begin) * eased);
      setValue(shownRef.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
};
