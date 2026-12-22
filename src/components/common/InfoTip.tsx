import { Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * Small "i" button beside a setting; tapping it opens a short explanation,
 * above any dialog or settings popover (`z-[60]`) it sits in.
 */
export const InfoTip = ({
  title,
  children,
}: {
  title: string;
  children: string;
}) => (
  <Popover>
    <PopoverTrigger asChild>
      <button
        type="button"
        aria-label={`About ${title}`}
        className="rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Info className="size-4" aria-hidden />
      </button>
    </PopoverTrigger>
    <PopoverContent className="z-[70] p-3 text-xs w-60">
      {children}
    </PopoverContent>
  </Popover>
);
