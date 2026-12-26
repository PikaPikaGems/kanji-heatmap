import { SearchType } from "@/lib/settings/settings";
import {
  useSearchSettings,
  useSearchSettingsDispatch,
} from "@/providers/search-settings-hooks";
import { useSavedGlyphSettings } from "@/hooks/use-glyph-settings";
import { SearchInput } from "./SearchInput";
import { useCallback } from "react";

export const SettledSearchInput = () => {
  const dispatch = useSearchSettingsDispatch();
  const settings = useSearchSettings();
  const [saved] = useSavedGlyphSettings();
  // A glyph search keeps its own options as the text changes; a new one starts
  // from the saved settings. Other search types drop them.
  const { directPartsOnly, variantsMatchOriginal } =
    settings.textSearch.type === "glyphs" ? settings.textSearch : saved;

  const onSettle = useCallback(
    (text: string, searchType: SearchType) => {
      dispatch("textSearch", {
        text,
        type: searchType,
        directPartsOnly,
        variantsMatchOriginal,
      });
    },
    [dispatch, directPartsOnly, variantsMatchOriginal]
  );

  return (
    <>
      <SearchInput
        onSettle={onSettle}
        initialText={settings.textSearch.text}
        initialSearchType={settings.textSearch.type}
      />
    </>
  );
};
