import { useId } from "react";
import { RadioRow } from "@/components/shared-practice/RadioRow";
import {
  type MasteryPageJump,
  useMasteryPageJump,
} from "@/hooks/use-mastery-page-jump";
import { masteryPageMeta } from "@/lib/pages/nav-links";

const JUMP_CHOICES: { value: MasteryPageJump; label: string }[] = [
  { value: "mastery", label: "Jump to My Mastery" },
  { value: "notes", label: "Jump to My Memory Notes" },
  { value: "top", label: "Start at the top" },
];

/** User Preferences → Presentation: where kanji open on the mastery page. */
export const MasteryPageJumpPicker = () => {
  const name = useId();
  const [current, setJump] = useMasteryPageJump();

  return (
    <fieldset className="mt-4 text-left">
      <legend className="mb-2 text-sm font-semibold">
        When you open a kanji on the {masteryPageMeta.title} page
      </legend>
      <div className="flex flex-col gap-2">
        {JUMP_CHOICES.map(({ value, label }) => (
          <RadioRow
            key={value}
            name={name}
            value={value}
            current={current}
            label={label}
            onChange={setJump}
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Both jumps open your mastery and your memory notes, and close the other
        sections.
      </p>
    </fieldset>
  );
};
