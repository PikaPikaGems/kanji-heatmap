import { ReactNode } from "react";
import {
  Popover,
  PopoverCardArrow,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SmallUnexpectedErrorFallback } from "../error/SmallUnexpectedErrorFallback";
import { ErrorBoundary } from "../error";
import { cn } from "@/lib/utils";

export const GenericPopover = ({
  trigger,
  content,
  contentClassName = "w-auto p-0 m-0",
  showArrow = true,
  modal = false,
  focusOnOpen = true,
  open,
  onOpenChange,
}: {
  trigger: ReactNode;
  content: ReactNode;
  /** Merged over PopoverContent's base classes (w-72 p-4 …). */
  contentClassName?: string;
  showArrow?: boolean;
  /**
   * Needed inside Dialog/Drawer: otherwise the portaled content sits outside
   * the overlay and cannot be clicked.
   */
  modal?: boolean;
  /** When false, opening leaves focus where it was instead of moving to the first button inside. */
  focusOnOpen?: boolean;
  /** Pass both for a controlled popover; omit for uncontrolled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) => {
  return (
    <Popover modal={modal} open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className={cn("flex flex-col", contentClassName)}
        // A long popover (the radical popover's details) can be taller than
        // the space beside its trigger; scroll inside it instead of running
        // off the screen. The cap is on the whole box, its padding and border
        // included, at the space Radix says is available (2px less, so
        // rounding never makes it overflow and flip), but never under half
        // the screen: a cap at a small space would always "fit", so the
        // popover would never flip to the roomier side when it grows.
        style={{
          maxHeight:
            "max(calc(var(--radix-popover-content-available-height) - 2px), 50dvh)",
        }}
        collisionPadding={16}
        onOpenAutoFocus={focusOnOpen ? undefined : (e) => e.preventDefault()}
      >
        {showArrow && <PopoverCardArrow />}
        <div className="min-h-0 overflow-y-auto">
          <ErrorBoundary
            fallback={
              <div className="p-4">
                <SmallUnexpectedErrorFallback />
              </div>
            }
          >
            {content}
          </ErrorBoundary>
        </div>
      </PopoverContent>
    </Popover>
  );
};
