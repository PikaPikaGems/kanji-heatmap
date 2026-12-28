// "ある!" in a reading search: ！ too (the field turns ! into it), and any
// spaces before it.
const OFFICIAL_ONLY_CODE = /\s*[!！]\s*$/;

/**
 * A reading search's text, split into the reading and its code: a "!" at the
 * end keeps only the kanji whose official (常用漢字表) readings match.
 */
export const parseReadingQuery = (text: string) => ({
  reading: text.replace(OFFICIAL_ONLY_CODE, ""),
  officialOnly: OFFICIAL_ONLY_CODE.test(text),
});
