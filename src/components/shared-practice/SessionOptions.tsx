import { ReactNode, useState } from "react";
import { ChevronRight } from "lucide-react";
import { cnSectionHeading } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/**
 * Every practice game's "Session options" on its start screen: a quiet
 * section label that opens the options. Closed, it shows a one-line summary
 * of the current settings, so they can be checked without opening it.
 */
export const SessionOptions = ({
  summary,
  children,
}: {
  summary: string;
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <section className="flex flex-col text-left border-t border-dashed">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex flex-col gap-0.5 py-3 text-left rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className={cn("flex items-center gap-1", cnSectionHeading)}>
          Session options
          <ChevronRight
            aria-hidden
            className={cn("size-3.5 transition-transform", open && "rotate-90")}
          />
        </span>
        {!open && (
          <span className="text-xs truncate text-muted-foreground">
            {summary}
          </span>
        )}
      </button>
      {open && (
        <div className="flex flex-col gap-4 pt-1 pb-2 animate-fade-in-fast">
          {children}
        </div>
      )}
    </section>
  );
};
