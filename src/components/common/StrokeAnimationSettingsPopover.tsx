import { StrokeAnimationSettingsFields } from "@/components/common/StrokeAnimationSettingsFields";
import { SettingsPopover } from "@/components/common/SettingsPopover";

export const StrokeAnimationSettingsPopover = () => (
  <SettingsPopover
    label="Stroke order animation settings"
    heading="Stroke animation"
  >
    <StrokeAnimationSettingsFields />
  </SettingsPopover>
);
