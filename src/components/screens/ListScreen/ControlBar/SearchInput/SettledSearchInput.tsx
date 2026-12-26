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
  // A glyph search keeps its own value as the text changes; a new one starts
  // from the saved setting. Other search types drop it.
  const directPartsOnly =
    settings.textSearch.type === "glyphs"
      ? settings.textSearch.directPartsOnly
      : saved.directPartsOnly;

  const onSettle = useCallback(
    (text: string, searchType: SearchType) => {
      dispatch("textSearch", { text, type: searchType, directPartsOnly });
    },
    [dispatch, directPartsOnly]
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
