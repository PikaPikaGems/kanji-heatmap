import * as React from "react";

import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ScrollableDialogContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogContent>,
  "title"
> & {
  title: React.ReactNode;
  /** Before the title on its row, e.g. a back button. */
  titleStart?: React.ReactNode;
  description?: React.ReactNode;
  headerClassName?: string;
  titleClassName?: string;
  bodyClassName?: string;
  /**
   * "md": narrow (settings, writing practice). "wide": 90% of the screen, and
   * all of it on phones (a kanji's info, parts graph,
   * vocabulary and reading usefulness).
   * Default is full dialog width.
   */
  size?: "md" | "wide" | "default";
  /**
   * Fills a phone's screen from the start, so it doesn't grow as its content
   * arrives. Only a thin strip is left around it there, too easy to tap by
   * accident, so on phones a tap outside doesn't close it.
   */
  fillsPhone?: boolean;
  /**
   * When false, the body is a flex slot only; children own scrolling
   * (e.g. Sort and Filter form with a sticky footer).
   */
  scrollBody?: boolean;
};

export const ScrollableDialogContent = ({
  title,
  titleStart,
  description,
  children,
  className,
  headerClassName,
  titleClassName,
  bodyClassName,
  size = "default",
  scrollBody = true,
  fillsPhone = false,
  onPointerDownOutside,
  ...props
}: ScrollableDialogContentProps) => (
  <DialogContent
    className={cn(
      "flex max-h-[96dvh] min-h-0 flex-col gap-0 overflow-hidden px-0 py-0",
      size === "md" && "max-w-md",
      size === "wide" && "md:w-[90vw] md:max-w-none",
      fillsPhone && "max-sm:h-[96dvh]",
      className
    )}
    onPointerDownOutside={(event) => {
      if (fillsPhone && window.matchMedia("(max-width: 639px)").matches) {
        event.preventDefault();
      }
      onPointerDownOutside?.(event);
    }}
    {...props}
  >
    {/* Tall enough (and padded right) that the body starts below the
        corner close button and a long title never runs under it. Phones get
        tighter padding here and in the body, to leave room for the content. */}
    <DialogHeader
      className={cn(
        "min-h-14 shrink-0 justify-center py-2 pl-5 pr-14 sm:min-h-0 sm:pl-6 sm:pr-16 sm:pt-5 sm:pb-4",
        headerClassName
      )}
    >
      {titleStart == null ? (
        <DialogTitle className={cn("m-0", titleClassName)}>{title}</DialogTitle>
      ) : (
        <div className="flex items-center gap-3">
          {titleStart}
          <DialogTitle className={cn("m-0", titleClassName)}>
            {title}
          </DialogTitle>
        </div>
      )}
      {description != null && (
        <DialogDescription className="sr-only">{description}</DialogDescription>
      )}
    </DialogHeader>
    <div
      className={cn(
        scrollBody
          ? "min-h-0 flex-1 overflow-y-auto px-3 pb-4 sm:px-4 sm:pb-6"
          : "flex min-h-0 flex-1 flex-col",
        bodyClassName
      )}
    >
      {children}
    </div>
  </DialogContent>
);
