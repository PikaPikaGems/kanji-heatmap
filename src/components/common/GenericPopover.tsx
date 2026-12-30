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
  whenTooTall = "scroll",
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
  /**
   * When neither side of the trigger has room: "scroll" inside the space there
   * is, or "cover-trigger" to keep the full height and slide over the trigger
   * (it then scrolls only when taller than the screen).
   */
  whenTooTall?: "scroll" | "cover-trigger";
  /** Pass both for a controlled popover; omit for uncontrolled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) => {
  const coversTrigger = whenTooTall === "cover-trigger";
  return (
    <Popover modal={modal} open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className={cn(
          contentClassName,
          // Slides back by what doesn't fit (% is the popover's own height).
          coversTrigger &&
            "group/popover data-[side=top]:[translate:0_max(0px,100%-var(--radix-popover-content-available-height))] data-[side=bottom]:[translate:0_min(0px,var(--radix-popover-content-available-height)-100%)]"
        )}
        collisionPadding={16}
        onOpenAutoFocus={focusOnOpen ? undefined : (e) => e.preventDefault()}
        // Only a tap outside (or Esc) closes it, not focus moving. A popover
        // that just closed gives focus back to its trigger a moment later, and
        // that would close the next one, opened in the meantime.
        onFocusOutside={(e) => e.preventDefault()}
      >
        {showArrow && !coversTrigger && <PopoverCardArrow />}
        {showArrow && coversTrigger && (
          // The same box as the popover, slid the other way: the arrow stays at
          // the trigger, and the box below covers it as it slides over.
          <div className="absolute border border-transparent -inset-px pointer-events-none group-data-[side=top]/popover:[translate:0_min(0px,var(--radix-popover-content-available-height)-100%)] group-data-[side=bottom]/popover:[translate:0_max(0px,100%-var(--radix-popover-content-available-height))]">
            <PopoverCardArrow />
          </div>
        )}
        {/* A long popover (the radical popover's details) can be taller than
            the space beside its trigger; scroll inside it instead of running
            off the screen. The cap is the space Radix says is available
            (minus the box's padding and border), but never under half the
            screen: a cap at a small space would always "fit", so the popover
            would never flip to the roomier side when it grows. */}
        <div
          className={cn(
            "overflow-y-auto",
            coversTrigger && "relative bg-popover rounded-[calc(1rem-1px)]"
          )}
          style={{
            maxHeight: coversTrigger
              ? "calc(100dvh - 2rem - 2px)"
              : "max(calc(var(--radix-popover-content-available-height) - 1rem), 50dvh)",
          }}
        >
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
