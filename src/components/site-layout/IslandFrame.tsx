import type { ReactNode } from "react";
import { useScrollLockSettleRef } from "@/hooks/use-scroll-lock-fade-tick";

/** Shared by every item in an island: press, focus ring, no tap flash. */
export const ISLAND_ITEM_CN =
  "relative z-10 flex items-center justify-center h-9 rounded-full select-none outline-none [-webkit-tap-highlight-color:transparent] transition-[transform,colors,filter] duration-75 ease-out active:translate-y-[2px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** The floating pill at the bottom left, above the bottom banner. */
export const IslandFrame = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => {
  const settleRef = useScrollLockSettleRef<HTMLElement>();

  return (
    <nav
      ref={settleRef}
      aria-label={label}
      className="fixed-viewport-layer fixed z-40 left-[calc(0.75rem+env(safe-area-inset-left))] bottom-[calc(0.75rem+env(safe-area-inset-bottom)+var(--bottom-banner-height,0px))]"
    >
      <div className="relative flex items-center gap-0.5 p-1 rounded-full bg-background border-2 border-b-[5px] border-foreground/20 shadow-md">
        {children}
      </div>
    </nav>
  );
};
