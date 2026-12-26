import {
  GLYPH_SEARCH_OPTION_ARR,
  type GlyphSearchOptions,
} from "@/lib/settings/settings";
import { URL_PARAMS } from "@/lib/settings/url-params";

export const radicalSearchHref = (searchText: string) =>
  `/?search-type=radicals&search-text=${encodeURIComponent(searchText)}`;

export const glyphSearchHref = (glyph: string, options: GlyphSearchOptions) => {
  const optionParams = GLYPH_SEARCH_OPTION_ARR.filter(
    (option) => options[option]
  ).map((option) => `&${URL_PARAMS.textSearch[option]}=1`);
  return `/?search-type=glyphs&search-text=${encodeURIComponent(glyph)}${optionParams.join("")}`;
};

export const scottPartSearchHref = (part: string) =>
  `/?search-type=scott-parts&search-text=${encodeURIComponent(part)}`;
