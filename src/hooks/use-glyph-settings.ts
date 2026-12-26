import { useLocalStorage } from "@/hooks/use-local-storage";
import { GLYPH_TYPE_ARR } from "@/lib/glyph-search";
import {
  DEFAULT_GLYPH_SETTINGS,
  type GlyphSettings,
} from "@/lib/glyph-settings";
import {
  useSearchSettings,
  useSearchSettingsDispatch,
} from "@/providers/search-settings-hooks";

const GLYPH_SETTINGS_KEY = "glyph-search-settings";

/** The glyph search settings as saved, without the current search's own. */
export const useSavedGlyphSettings = () => {
  const [stored, setSaved] = useLocalStorage<GlyphSettings>(
    GLYPH_SETTINGS_KEY,
    DEFAULT_GLYPH_SETTINGS
  );
  // Keys missing from an older saved value fall back to the defaults, and
  // types the app no longer has are dropped (at least one stays shown).
  const settings = { ...DEFAULT_GLYPH_SETTINGS, ...stored };
  const types = GLYPH_TYPE_ARR.filter((type) => settings.types.includes(type));
  const saved: GlyphSettings = {
    ...settings,
    types: types.length > 0 ? types : DEFAULT_GLYPH_SETTINGS.types,
  };
  return [saved, setSaved] as const;
};

/**
 * The glyph search settings (the glyph drawer, User Preferences → Glyph
 * Search). "Direct parts only" changes the results, so a glyph search also
 * has it in its URL: during one, the URL's value is the one shown, and a
 * shared link keeps its own. The saved value starts every new glyph search.
 */
export const useGlyphSettings = () => {
  const [saved, setSaved] = useSavedGlyphSettings();
  const { textSearch } = useSearchSettings();
  const dispatch = useSearchSettingsDispatch();
  const isGlyphSearch = textSearch.type === "glyphs";

  const settings: GlyphSettings = {
    ...saved,
    directPartsOnly: isGlyphSearch
      ? (textSearch.directPartsOnly ?? false)
      : saved.directPartsOnly,
  };

  const setSetting = <K extends keyof GlyphSettings>(
    key: K,
    value: GlyphSettings[K]
  ) => {
    setSaved(key, value);
    if (key === "directPartsOnly" && isGlyphSearch) {
      dispatch("textSearch", {
        ...textSearch,
        directPartsOnly: value === true,
      });
    }
  };
  return [settings, setSetting] as const;
};
