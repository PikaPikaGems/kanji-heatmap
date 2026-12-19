import { cn } from "@/lib/utils";

/** The small rounded square that shows a level's color before its label. */
export const LevelSquare = ({ colorCn }: { colorCn: string }) => (
  <span className={cn("block mr-1 rounded-[2px] size-2 shrink-0", colorCn)} />
);
