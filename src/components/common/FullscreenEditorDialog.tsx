import type { ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { CircleX } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { useVisualViewport } from "@/hooks/use-visual-viewport";
import { cn } from "@/lib/utils";

/**
 * Phone-friendly compose surface: pinned to the visual viewport so the
 * soft keyboard does not cover the textarea (unlike editing inside a
 * drawer or modal). Focuses the first textarea when it opens.
 *
 * Same `z-50` as every drawer and dialog, so whichever opened last is on top:
 * this covers the kanji drawer, and the login dialog it can open covers this.
 */
export const FullscreenEditorDialog = ({
  open,
  onOpenChange,
  title,
  description,
  headerExtra,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: string;
  /** Shown under the title, e.g. a tips popover. */
  headerExtra?: ReactNode;
  children: ReactNode;
}) => {
  const viewport = useVisualViewport();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          className={cn(
            "fixed inset-x-0 z-50 flex flex-col gap-0 overflow-hidden border-0 bg-background p-0 shadow-none outline-none",
            "duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=open]:slide-in-from-bottom-2 data-[state=closed]:slide-out-to-bottom-2"
          )}
          style={{ top: viewport.offsetTop, height: viewport.height }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const textarea = (event.currentTarget as HTMLElement).querySelector(
              "textarea"
            );
            textarea?.focus();
          }}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <DialogHeader className="relative gap-1 px-4 py-3 pr-16 text-left shrink-0">
            <DialogTitle className="flex items-center gap-2 text-base">
              {title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {description}
            </DialogDescription>
            {headerExtra}
            <DialogPrimitive.Close asChild className="absolute top-2 right-2">
              <Button
                variant="ghost"
                size="icon"
                className="p-4 border-2 border-dashed rounded-xl bg-background"
              >
                <CircleX className="size-8" />
                <span className="sr-only">Close</span>
              </Button>
            </DialogPrimitive.Close>
          </DialogHeader>
          <div className="flex flex-col flex-1 min-h-0 gap-3 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {children}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
};
