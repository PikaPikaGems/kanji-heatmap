import { FreqGradientInfoIcon } from "@/components/common/freq/FreqGradientInfoIcon";
import { StudyStatusBorderMeanings } from "@/components/common/StudyStatusBorderMeanings";
import { SegmentedTabsList } from "@/components/ui/segmented-tabs";
import { Tabs } from "@/components/ui/tabs";
import {
  DesignSettings,
  FrequencyColorSettings,
  H2,
  ItemPresentationSettingsFrame,
} from "../ListScreen/ControlBar/ItemPresentation/ItemPresentationContent";
import { ItemPresentationPopoverShell } from "../ListScreen/ControlBar/ItemPresentation/ItemPresentationPopoverShell";
import { MasteryColorSettings } from "../MasteryScreen/MasteryColorSection";
import { type EditTileColors, useEditTileColors } from "./use-edit-tile-colors";

/** The background colors of `/` or `/mastery`, with their own settings. */
const BackgroundColorTabs = () => {
  const [tileColors, setTileColors] = useEditTileColors();
  const isFrequency = tileColors === "frequency";

  return (
    <>
      <H2>
        Background Color Meaning {isFrequency && <FreqGradientInfoIcon />}
      </H2>
      <Tabs
        value={tileColors}
        onValueChange={(v) => setTileColors(v as EditTileColors)}
      >
        <SegmentedTabsList<EditTileColors>
          value={tileColors}
          label="Background Color Meaning"
          compact
          className="w-full mt-1 mb-3"
          options={[
            { value: "frequency", label: "Frequency" },
            { value: "mastery", label: "Mastery" },
          ]}
        />
      </Tabs>
      <div key={tileColors} className="animate-fade-in-fast">
        {isFrequency ? <FrequencyColorSettings /> : <MasteryColorSettings />}
      </div>
    </>
  );
};

/**
 * Item presentation on /bookmarks/edit, where borders always show study status.
 */
const EditPresentationPopover = ({
  initiallyOpen = false,
}: {
  initiallyOpen?: boolean;
}) => (
  <ItemPresentationPopoverShell initiallyOpen={initiallyOpen}>
    <ItemPresentationSettingsFrame>
      <DesignSettings />
      <H2>Border Color Meaning</H2>
      <p className="text-xs text-muted-foreground">
        Always study status on this screen.
      </p>
      <StudyStatusBorderMeanings />
      <BackgroundColorTabs />
    </ItemPresentationSettingsFrame>
  </ItemPresentationPopoverShell>
);

export default EditPresentationPopover;
