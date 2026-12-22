import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The kanji drawer sections' loading state: a centered spinner holding the
 * section's place (Kanji Essay, notes, AI essays, Visual Mnemonics).
 */
export const SectionLoading = ({
  label = "Loading",
  delayed = false,
  className,
}: {
  /** Read by screen readers, e.g. "Loading essay". */
  label?: string;
  /** Fades in after a beat, so quick loads never flash it. */
  delayed?: boolean;
  className?: string;
}) => (
  <div
    role="status"
    aria-label={label}
    className={cn(
      "flex items-center justify-center w-full h-48",
      delayed && "animate-[fade-in_0.2s_ease-out_300ms_both]",
      className
    )}
  >
    <Loader2 className="size-7 animate-spin" />
  </div>
);
