import { ReactNode } from "react";
import { BottomBar } from "./BottomBar";

/** Standard page container (Dashboard, Mastery): centered column with the
 * BottomBar footer, whose own dotted line is the only one. */
export const ScreenShell = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col w-full max-w-4xl gap-6 px-1 py-5 mx-auto sm:gap-8 sm:px-3 sm:py-8">
    {children}
    <BottomBar justify="center" />
  </div>
);
