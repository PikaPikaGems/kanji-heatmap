import { useMemo, useState } from "react";
import { useSphmnDrawer } from "@/kanji-worker/kanji-worker-hooks";
import { Switch } from "@/components/ui/switch";
import { PartGroups } from "../RadicalScreen/PartGroups";
import { StickyPill } from "../RadicalScreen/StickyPill";
import { groupByKanjiCount, ungrouped } from "../RadicalScreen/group-parts";

const BandsSwitch = ({
  showBands,
  onChange,
}: {
  showBands: boolean;
  onChange: (showBands: boolean) => void;
}) => (
  <StickyPill>
    <Switch
      id="component-bands"
      checked={showBands}
      onCheckedChange={onChange}
    />
    <label
      htmlFor="component-bands"
      className="text-xs font-bold cursor-pointer select-none"
    >
      Group by how many kanji
    </label>
  </StickyPill>
);

/**
 * The Parts (Scott) drawer: sph-mn's components, split into bands by match
 * count (the default) or as one list, most matches first; a switch at the top
 * flips between them.
 */
export const ComponentScreenContent = ({
  value,
  setValue,
}: {
  value: Set<string>;
  setValue: (_: Set<string>) => void;
}) => {
  const { data: drawer } = useSphmnDrawer();
  const [showBands, setShowBands] = useState(true);
  const groups = useMemo(() => {
    if (drawer == null) return null;
    const parts = drawer.map(([part, matches, strokes]) => ({
      part,
      matches,
      strokes,
    }));
    return showBands ? groupByKanjiCount(parts) : ungrouped(parts);
  }, [drawer, showBands]);

  if (groups == null) {
    return null;
  }

  return (
    <>
      <BandsSwitch showBands={showBands} onChange={setShowBands} />
      <PartGroups
        key={showBands ? "bands" : "list"}
        groups={groups}
        value={value}
        setValue={setValue}
      />
    </>
  );
};
