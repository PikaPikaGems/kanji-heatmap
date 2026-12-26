export const radicalSearchHref = (searchText: string) =>
  `/?search-type=radicals&search-text=${encodeURIComponent(searchText)}`;

export const glyphSearchHref = (glyph: string, directPartsOnly: boolean) =>
  `/?search-type=glyphs&search-text=${encodeURIComponent(glyph)}${directPartsOnly ? "&search-direct-parts=1" : ""}`;

export const scottPartSearchHref = (part: string) =>
  `/?search-type=scott-parts&search-text=${encodeURIComponent(part)}`;
