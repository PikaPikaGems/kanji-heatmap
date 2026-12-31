import type { ReactNode } from "react";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GenericPopover } from "@/components/common/GenericPopover";

/** A dashboard chart's cog button; its settings open in a popover. */
export const ChartSettingsPopover = ({
  label,
  children,
}: {
  /** For screen readers, e.g. "Activity heatmap settings". */
  label: string;
  children: ReactNode;
}) => (
  <GenericPopover
    contentClassName="m-0 p-0 max-w-56"
    trigger={
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="p-2 rounded-xl bg-background"
        aria-label={label}
      >
        <Settings className="size-2" />
      </Button>
    }
    content={<div className="p-5 space-y-3 text-left">{children}</div>}
  />
);
