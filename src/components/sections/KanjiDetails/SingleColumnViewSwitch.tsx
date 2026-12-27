import { useRef } from "react";
import { flushSync } from "react-dom";
import { FlagSwitch } from "@/components/common/FlagSwitch";
import { KANJI_LAYOUT_ATTRIBUTE } from "@/lib/kanji-section-constants";
import {
  useShowSingleColumnSwitch,
  useSingleColumnView,
} from "@/hooks/use-single-column-view";

/**
 * Only on screens wide enough for two columns (phones always have one), and
 * only once User Preferences shows it.
 */
export const SingleColumnViewSwitch = () => {
  const [singleColumn, setSingleColumn] = useSingleColumnView();
  const [shown] = useShowSingleColumnSwitch();
  const ref = useRef<HTMLDivElement>(null);

  if (!shown) return null;

  return (
    <div ref={ref} className="hidden md:block">
      <FlagSwitch
        label="Single Column View"
        checked={singleColumn}
        onCheckedChange={(next) => {
          // The other layout scrolls in another box, which starts at its top:
          // apply it now, then bring the switch back into view.
          flushSync(() => setSingleColumn(next));
          ref.current?.scrollIntoView({ block: "center" });
          // Fade the new layout in. Not a keyed remount with a CSS class: that
          // would close the sections the user opened.
          ref.current
            ?.closest(`[${KANJI_LAYOUT_ATTRIBUTE}]`)
            ?.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: 400,
              easing: "ease-out",
            });
        }}
      />
    </div>
  );
};
