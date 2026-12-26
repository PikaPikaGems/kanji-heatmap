import { PartSearchDrawer } from "../RadicalScreen/PartSearchDrawer";
import { ComponentScreenContent } from "./ComponentScreen";

// Like RadicalsControl: the selection is the search text, one character per
// part, and every change is reported back through `onChange`.
export const ComponentsControl = ({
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
      title="Parts (Scott) Search"
      description="Search by Part (Scott)"
      noun="Parts"
      emptyTitle="Select Parts (Scott)"
      // Most parts have no keyword; show just the glyph.
      missingKeyword={null}
      selected={selected}
      onSelect={(next) => onChange(next.join(""))}
    >
      <ComponentScreenContent
        value={new Set(selected)}
        setValue={(next) => onChange([...next].join(""))}
      />
    </PartSearchDrawer>
  );
};
