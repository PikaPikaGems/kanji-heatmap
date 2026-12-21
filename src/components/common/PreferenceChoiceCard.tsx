import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One quiet card in a User Preferences picker (Frequency Badges, Level
 * Colors): a sample of the choice above its name.
 */
export const PreferenceChoiceCard = ({
  name,
  selected,
  onSelect,
  children,
}: {
  name: string;
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onSelect}
    className={cn(
      "flex flex-col items-center gap-2 px-1 pt-3 pb-2.5 border rounded-2xl transition-colors",
      selected
        ? "border-muted-foreground bg-foreground/[0.04] text-foreground"
        : "border-border text-muted-foreground hover:border-muted-foreground"
    )}
  >
    {children}
    <span className="text-xs font-medium">{name}</span>
  </button>
);
