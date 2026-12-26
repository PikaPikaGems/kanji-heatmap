import type { ReactNode } from "react";

/**
 * A drawer's own setting, kept in its upper left corner while the parts
 * scroll under it. Only the pill takes taps, so parts beside it stay usable.
 */
export const StickyPill = ({ children }: { children: ReactNode }) => (
  // pr-12 keeps the pill clear of the drawer's close button.
  <div className="sticky z-10 w-full pb-2 pr-12 text-left pointer-events-none top-2">
    <div className="flex items-center gap-2 px-3 py-1 rounded-full shadow-md pointer-events-auto w-fit bg-background">
      {children}
    </div>
  </div>
);
