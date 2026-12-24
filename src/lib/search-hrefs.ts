export const radicalSearchHref = (searchText: string) =>
  `/?search-type=radicals&search-text=${encodeURIComponent(searchText)}`;

export const glyphSearchHref = (glyph: string) =>
  `/?search-type=glyphs&search-text=${encodeURIComponent(glyph)}`;

export const scottPartSearchHref = (part: string) =>
  `/?search-type=scott-parts&search-text=${encodeURIComponent(part)}`;
