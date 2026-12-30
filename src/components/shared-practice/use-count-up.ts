import { useEffect, useState } from "react";

/** Keep in step with .animate-deck-progress-fill in index.css. */
const COUNT_UP_MS = 900;

/** Animates from `from` (default 0) up to `target` over COUNT_UP_MS on mount. */
export const useCountUp = (target: number, from = 0) => {
  const [value, setValue] = useState(from);

  // Effect needed: requestAnimationFrame loop driving the count-up,
  // cancelled on unmount/target change.
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / COUNT_UP_MS, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, from]);

  return value;
};
