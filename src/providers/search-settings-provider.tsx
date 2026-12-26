import { ReactNode, useCallback, useLayoutEffect, useMemo } from "react";

import {
  FilterSettings,
  GLYPH_SEARCH_OPTION_ARR,
  SearchSettings,
  SortSettings,
  TextSearch,
} from "@/lib/settings/settings";
import {
  defaultSearchType,
  toGlyphSearchOptions,
  toSearchParams,
  toSearchSettings,
} from "@/lib/settings/search-settings-adapter";
import { useSearchParams, useUrlLocation } from "@/hooks/routing-hooks";
import { searchSettings } from "./search-settings-hooks";
import { URL_PARAMS } from "@/lib/settings/url-params";
import { rememberSearch, SEARCH_SHARING_PAGES } from "@/lib/home-search-memory";

export function SearchSettingsProvider({ children }: { children: ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useUrlLocation();

  const updateItem = useCallback(
    (
      key: keyof SearchSettings,
      value: TextSearch | FilterSettings | SortSettings
    ) => {
      setSearchParams((prev) => {
        // if only text search type is changed, but no search text
        // then no transformation should be done in the URL
        if (key === "textSearch") {
          const newVal = value as TextSearch;
          const oldSearchText = prev.get(URL_PARAMS.textSearch.text) ?? "";
          const oldSearchType =
            prev.get(URL_PARAMS.textSearch.type) ?? defaultSearchType;
          const oldOptions = toGlyphSearchOptions(prev);
          // Skip only when nothing meaningful changed: still no search text AND
          // the search type and its options already match what's in the URL. Otherwise a type
          // switch (e.g. radicals -> handwriting) with empty text would never
          // be written, leaving the URL stuck on the previous type.
          if (
            newVal.text === "" &&
            oldSearchText === "" &&
            oldSearchType === newVal.type &&
            GLYPH_SEARCH_OPTION_ARR.every(
              (option) =>
                (oldOptions[option] ?? false) === (newVal[option] ?? false)
            )
          ) {
            return prev;
          }
        }

        return toSearchParams(prev, key, value);
      });
    },
    [setSearchParams]
  );

  useLayoutEffect(() => {
    // we do not dabble with the search params on pages where we shouldn't such as `/docs`
    if (!SEARCH_SHARING_PAGES.includes(location)) {
      return;
    }
    const current = window.location.search.replace(/^\?/, "");
    const prev = new URLSearchParams(current);
    const searchSettings = toSearchSettings(prev);
    const partial1 = toSearchParams(
      prev,
      "textSearch",
      searchSettings.textSearch
    );
    const partial2 = toSearchParams(
      partial1,
      "filterSettings",
      searchSettings.filterSettings
    );
    const final = toSearchParams(
      partial2,
      "sortSettings",
      searchSettings.sortSettings
    );

    // Nothing to normalize: writing anyway would leave a bare `?` in the URL.
    if (final.toString() === current) {
      return;
    }
    setSearchParams(final, { replace: true });
  }, [setSearchParams, location]);

  // Effect needed: persists the page's search string to an external memory
  // store whenever the router-owned params change.
  useLayoutEffect(() => {
    if (SEARCH_SHARING_PAGES.includes(location)) {
      rememberSearch(location, searchParams.toString());
    }
  }, [location, searchParams]);

  const storageData: SearchSettings = useMemo(() => {
    return toSearchSettings(searchParams);
  }, [searchParams]);

  return (
    <searchSettings.StateContext.Provider value={storageData}>
      <searchSettings.DispatchContext.Provider value={updateItem}>
        {children}
      </searchSettings.DispatchContext.Provider>
    </searchSettings.StateContext.Provider>
  );
}
