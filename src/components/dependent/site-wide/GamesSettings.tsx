import type { ReactNode } from "react";
import { DottedSeparator } from "@/components/ui/dotted-separator";
import { ReadingSoundOptions } from "@/components/recognition-practice-v1/ReadingSoundOptions";
import { useReadingSettings } from "@/components/recognition-practice-v1/use-reading-settings";
import { WritingSoundOptions } from "@/components/production-practice-v1/WritingSoundOptions";
import { useWritingSettings } from "@/components/production-practice-v1/use-writing-settings";
import { ToggleRow } from "@/components/shared-practice/ToggleRow";

/** Games that save their session options together. */
const GameGroup = ({
  title,
  games,
  note,
  children,
}: {
  title: string;
  games: string;
  /** Which of the options only some of the games use. */
  note: string;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-4 text-left">
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">{games}</p>
    </div>
    {children}
    <p className="-mt-2 text-xs text-muted-foreground">{note}</p>
  </section>
);

const ReadingGames = () => {
  const { settings, setSetting } = useReadingSettings();
  return (
    <GameGroup
      title="Reading games"
      games="Reading Practice, Extra Words, Reading Mastery"
      note="Random order and font are for practice only."
    >
      <ReadingSoundOptions />
      <ToggleRow
        label="Randomize order"
        checked={settings.randomizeOrder}
        onChange={(v) => setSetting("randomizeOrder", v)}
      />
      <ToggleRow
        label="Randomize font"
        checked={settings.randomizeFont}
        onChange={(v) => setSetting("randomizeFont", v)}
      />
    </GameGroup>
  );
};

const WritingGames = () => {
  const { settings, setSetting } = useWritingSettings();
  return (
    <GameGroup
      title="Writing games"
      games="Writing Practice, Writing Mastery"
      note="Random order is for practice only."
    >
      <WritingSoundOptions />
      <ToggleRow
        label="Randomize order"
        checked={settings.randomizeOrder}
        onChange={(v) => setSetting("randomizeOrder", v)}
      />
    </GameGroup>
  );
};

/** User Preferences → Games: the same saved options as their start screens. */
export const GamesSettings = () => (
  <div className="px-2 pb-2">
    <ReadingGames />
    <DottedSeparator className="my-5 border-muted-foreground/30" />
    <WritingGames />
  </div>
);
