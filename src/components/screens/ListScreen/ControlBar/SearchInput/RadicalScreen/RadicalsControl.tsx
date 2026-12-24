import { PartSearchDrawer } from "./PartSearchDrawer";
import { RadicalScreenContent } from "./RadicalScreen";

// The selected radicals are derived from `value` (the search text); selecting or
// removing a radical reports the new string back through `onChange`.
export const RadicalsControl = ({
  isOpen,
  onClose,
  value,
  onChange,
}: {
  isOpen: boolean;
  onClose: () => void;
  value: string;
  onChange: (newValue: string) => void;
}) => {
  const selected = [...value];
  return (
    <PartSearchDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Radical Search"
      description="Search by Radical"
      noun="Radicals"
      selected={selected}
      onSelect={(next) => onChange(next.join(""))}
    >
      <RadicalScreenContent
        value={new Set(selected)}
        setValue={(next) => onChange([...next].join(""))}
      />
    </PartSearchDrawer>
  );
};
