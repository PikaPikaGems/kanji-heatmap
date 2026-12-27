import { useRef } from "react";
import { flushSync } from "react-dom";
import { FlagSwitch } from "@/components/common/FlagSwitch";
import { useSingleColumnView } from "@/hooks/use-single-column-view";

/** Only on screens wide enough for two columns; phones always have one. */
export const SingleColumnViewSwitch = () => {
  const [singleColumn, setSingleColumn] = useSingleColumnView();
  const ref = useRef<HTMLDivElement>(null);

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
        }}
      />
    </div>
  );
};
