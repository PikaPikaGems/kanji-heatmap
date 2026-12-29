import { cn } from "@/lib/utils";

/**
 * One placeholder, pulsing in step with the others: a soft grey fill, with a
 * dotted outline where the loaded item has one (word buttons, parts).
 */
export const Bone = ({
  className,
  dotted = false,
}: {
  className: string;
  dotted?: boolean;
}) => (
  <span
    className={cn(
      "block animate-pulse bg-foreground/10",
      dotted && "border-2 border-dotted border-foreground/30",
      className
    )}
    aria-hidden
  />
);
