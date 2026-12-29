import { LayoutPanelTop, Table2, type LucideIcon } from "lucide-react";
import { PreferenceChoiceCard } from "@/components/common/PreferenceChoiceCard";
import { type MasteryView, useMasteryView } from "@/hooks/use-mastery-view";

const VIEW_CHOICES: { view: MasteryView; name: string; Icon: LucideIcon }[] = [
  { view: "panels", name: "Panels", Icon: LayoutPanelTop },
  { view: "table", name: "Table", Icon: Table2 },
];

/** User Preferences → Presentation → My Mastery: panels or the table. */
export const MasteryViewPicker = () => {
  const [current, setView] = useMasteryView();

  return (
    <div className="mt-4 text-left">
      <span className="block mb-2 text-sm font-semibold">My Mastery</span>
      <div className="grid grid-cols-4 gap-2">
        {VIEW_CHOICES.map(({ view, name, Icon }) => (
          <PreferenceChoiceCard
            key={view}
            name={name}
            selected={current === view}
            onSelect={() => setView(view)}
          >
            <Icon aria-hidden className="size-5" />
          </PreferenceChoiceCard>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        How your progress shows in the kanji details.
      </p>
    </div>
  );
};
