import { ReactNode, type SyntheticEvent } from "react";
import {
  Popover,
  PopoverCardArrow,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SmallUnexpectedErrorFallback } from "../error/SmallUnexpectedErrorFallback";
import { ErrorBoundary } from "../error";

/**
 * An open Dialog or Drawer cancels every wheel and touch scroll outside itself,
 * from a listener on the document. A popover opened inside one is portaled out
 * of it, so its scroll events must not get that far, or it can't be scrolled.
 */
const keepFromScrollLock = (e: SyntheticEvent) => e.stopPropagation();

export const GenericPopover = ({
  trigger,
  content,
  contentClassName = "w-auto p-0 m-0",
  showArrow = true,
  modal = false,
  focusOnOpen = true,
  contentScrolls = false,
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
   * The content scrolls a part of itself (a flex column with a `min-h-0`
   * scroll box), e.g. to keep a row at the bottom in view.
   */
  contentScrolls?: boolean;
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
            (minus the box's padding and border), but with a floor: a cap at a
            small space would always "fit", so the popover would never flip to
            the roomier side when it grows. The roomier side is always over
            40% of the screen, so that floor never pushes it off the screen. */}
        <div
          className={contentScrolls ? "flex flex-col" : "overflow-y-auto"}
          data-vaul-no-drag
          // A modal popover has its own scroll lock, which lets it scroll.
          onWheel={modal ? undefined : keepFromScrollLock}
          onTouchMove={modal ? undefined : keepFromScrollLock}
          style={{
            maxHeight: contentScrolls
              ? "max(calc(var(--radix-popover-content-available-height) - 4px), 40dvh)"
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
