import type { ReactNode } from "react";
import { Settings } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import { Button } from "@/components/ui/button";

/**
 * The dashed cog in a panel's top-left corner (stroke order animation,
 * parts graph) and the popover of settings it opens, under a heading.
 */
export const SettingsPopover = ({
  label,
  heading,
  children,
}: {
  /** The cog's accessible name. */
  label: string;
  heading: string;
  children: ReactNode;
}) => (
  <GenericPopover
    modal={true}
    showArrow
    contentClassName="z-[60] w-[min(100vw-2rem,20rem)] p-0"
    trigger={
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="p-4 border-2 border-dashed rounded-xl bg-background"
        aria-label={label}
      >
        <Settings className="size-8" />
      </Button>
    }
    content={
      <div className="p-4 space-y-3">
        <div className="pb-1 mb-4 text-xs font-extrabold tracking-widest uppercase border-b text-muted-foreground">
          {heading}
        </div>
        {children}
      </div>
    }
  />
);
