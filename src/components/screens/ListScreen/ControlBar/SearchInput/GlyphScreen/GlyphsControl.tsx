import { useState } from "react";
import { splitGlyphs } from "@/lib/glyph-search";
import { PartSearchDrawer } from "../RadicalScreen/PartSearchDrawer";
import { GlyphScreenContent } from "./GlyphScreen";
import { DEFAULT_GLYPH_LIST_SETTINGS } from "./glyph-settings";

// Like RadicalsControl: the selection is the search text, and every change is
// reported back through `onChange`.
export const GlyphsControl = ({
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
  const selected = splitGlyphs(value);
  // Kept here, not in the drawer's content, so closing the drawer keeps them.
  const [listSettings, setListSettings] = useState(DEFAULT_GLYPH_LIST_SETTINGS);
  return (
    <PartSearchDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Glyph Search"
      description="Search by Glyph"
      noun="Glyphs"
      missingKeyword={null}
      selected={selected}
      onSelect={(next) => onChange(next.join(""))}
    >
      <GlyphScreenContent
        value={new Set(selected)}
        setValue={(next) => onChange([...next].join(""))}
        listSettings={listSettings}
        onListSettingsChange={setListSettings}
      />
    </PartSearchDrawer>
  );
};
