import { ReactNode } from "react";

/**
 * An error or "not available" message in place of a whole page, centered under
 * the header. Every full-page one uses it, so they all sit at the same height.
 */
export const CenteredScreen = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col items-center justify-center gap-4 px-4 pt-12 text-center min-h-dvh pb-28 animate-fade-in">
    {children}
  </div>
);
