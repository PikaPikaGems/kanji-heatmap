import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const badgeCn = cn(badgeVariants({ variant: "default" }));
const badgeCnOutline = cn(badgeVariants({ variant: "outline" }));

/**
 * An outline badge you can tap, sized like the kanji popover's readings:
 * its "· · ·", parts and buttons.
 */
const badgeCnOutlineButton = cn(
  badgeCnOutline,
  "m-0.5 px-2 py-0.5 text-base cursor-pointer whitespace-nowrap hover:bg-neon-accent hover:text-black",
  "focus:ring-0 focus:ring-offset-0 focus-visible:ring-2 focus-visible:ring-offset-2"
);

export { badgeVariants, badgeCn, badgeCnOutline, badgeCnOutlineButton };
