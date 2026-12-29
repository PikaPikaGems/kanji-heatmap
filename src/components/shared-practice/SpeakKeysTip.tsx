import { useCoarsePointer } from "@/hooks/use-coarse-pointer";

const Key = ({ children }: { children: string }) => (
  <kbd className="px-1.5 py-0.5 font-mono text-[11px] border rounded bg-muted">
    {children}
  </kbd>
);

/**
 * A start screen's note on the listening keys (`useSpeakKeys`). Hidden on
 * touch screens, which have no keyboard.
 */
export const SpeakKeysTip = ({
  when,
  what,
}: {
  /** When the keys work, e.g. "during a batch". */
  when: string;
  /** What they read aloud. */
  what: "word" | "sentence";
}) => {
  const isCoarsePointer = useCoarsePointer();
  if (isCoarsePointer) return null;
  return (
    <p className="text-xs text-left text-muted-foreground">
      Tip: {when}, press <Key>!</Key> to hear the {what}, or <Key>@</Key> to
      hear it slowly.
    </p>
  );
};
