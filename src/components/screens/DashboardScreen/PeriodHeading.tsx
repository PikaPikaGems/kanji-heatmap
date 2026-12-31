import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The days a chart covers, centered above it, e.g. "Last 365 days". */
export const PeriodHeading = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "text-center text-base font-extrabold tabular-nums",
      className
    )}
  >
    {children}
  </div>
);
