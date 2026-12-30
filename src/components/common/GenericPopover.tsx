import { ReactNode } from "react";
import {
  Popover,
  PopoverCardArrow,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SmallUnexpectedErrorFallback } from "../error/SmallUnexpectedErrorFallback";
import { ErrorBoundary } from "../error";

export const GenericPopover = ({
  trigger,
  content,
  contentClassName = "w-auto p-0 m-0",
  showArrow = true,
  modal = false,
  focusOnOpen = true,
  heightAllowance = "1rem",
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
   * Room the height cap leaves for the box's own padding and border. Too much,
   * and a popover that just fits still scrolls, cutting off its last pixels.
   */
  heightAllowance?: string;
  /** Pass both for a controlled popover; omit for uncontrolled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) => {
  return (
    <Popover modal={modal} open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className={contentClassName}
        collisionPadding={16}
        onOpenAutoFocus={focusOnOpen ? undefined : (e) => e.preventDefault()}
        // Only a tap outside (or Esc) closes it, not focus moving. A popover
        // that just closed gives focus back to its trigger a moment later, and
        // that would close the next one, opened in the meantime.
        onFocusOutside={(e) => e.preventDefault()}
      >
        {showArrow && <PopoverCardArrow />}
        {/* A long popover (the radical popover's details) can be taller than
            the space beside its trigger; scroll inside it instead of running
            off the screen. The cap is the space Radix says is available
            (minus heightAllowance), but never under half the screen: a cap
            at a small space would always "fit", so the popover would never
            flip to the roomier side when it grows. */}
        <div
          className="overflow-y-auto"
          style={{
            maxHeight: `max(calc(var(--radix-popover-content-available-height) - ${heightAllowance}), 50dvh)`,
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
