import { useGlyphDrawer } from "@/kanji-worker/kanji-worker-hooks";
import {
  useSearchSettings,
  useSearchSettingsDispatch,
} from "@/providers/search-settings-hooks";
import { PartGroups } from "../RadicalScreen/PartGroups";
import { GlyphSettings } from "./GlyphSettings";
import {
  countByType,
  countGlyphs,
  groupGlyphs,
  type GlyphListSettings,
} from "./glyph-settings";

/**
 * The glyph drawer: every part in our own breakdown of the kanji. "Direct
 * parts only" changes the results, so it is part of the search (and the URL);
 * the rest only changes this list.
 */
export const GlyphScreenContent = ({
  value,
  setValue,
  listSettings,
  onListSettingsChange,
}: {
  value: Set<string>;
  setValue: (_: Set<string>) => void;
  listSettings: GlyphListSettings;
  onListSettingsChange: (settings: GlyphListSettings) => void;
}) => {
  const { textSearch } = useSearchSettings();
  const dispatch = useSearchSettingsDispatch();
  const { data: drawer } = useGlyphDrawer();
  if (drawer == null) return null;

  const directPartsOnly = textSearch.directPartsOnly ?? false;
  const glyphs = countGlyphs(drawer, directPartsOnly);
  return (
    <>
      {/* pr-12 keeps the line clear of the drawer's close button. */}
      <div className="w-full pt-1 pb-2 pl-1 pr-12 text-left">
        <GlyphSettings
          directPartsOnly={directPartsOnly}
          onDirectPartsOnlyChange={(next) =>
            dispatch("textSearch", { ...textSearch, directPartsOnly: next })
          }
          listSettings={listSettings}
          onListSettingsChange={onListSettingsChange}
          counts={countByType(glyphs)}
        />
      </div>
      <PartGroups
        key={[
          directPartsOnly,
          listSettings.groupBy,
          ...listSettings.types,
        ].join()}
        groups={groupGlyphs(glyphs, listSettings)}
        value={value}
        setValue={setValue}
      />
    </>
  );
};
