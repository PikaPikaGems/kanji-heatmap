import assetsPaths from "@/lib/assets-paths";

/** KanjiVG-style 5-digit hex filename stem used by dmak (`0xxxx.svg`). */
export function kanjiSvgCode(kanji: string): string {
  const char = [...kanji][0] ?? kanji;
  return `00000${char.charCodeAt(0).toString(16)}`.slice(-5);
}

/**
 * The ~2426 kanji the app ships have SVGs under `public/svg/` (copied
 * from the kanji-glyph-graph package), so those don't need the CDN at all.
 * Everything outside that set (e.g. 唸) still lazy-loads from the CDN below.
 */
export const LOCAL_KANJI_SVG_BASE_URI = "/svg/";

export function localKanjiSvgUrl(kanji: string): string {
  return `${LOCAL_KANJI_SVG_BASE_URI}${kanjiSvgCode(kanji)}.svg`;
}

export function kanjiSvgBaseUri(): string {
  return import.meta.env.MODE === "development" ||
    window.location.protocol === "http:"
    ? assetsPaths.dev.KANJI_SVGS
    : assetsPaths.KANJI_SVGS;
}

/** Absolute URL for a character's stroke-order SVG on the KanjiVG CDN. */
export function kanjiSvgUrl(kanji: string): string {
  return `${kanjiSvgBaseUri()}${kanjiSvgCode(kanji)}.svg`;
}

/** The response's SVG text; null when it is missing or not a KanjiVG file. */
async function readKanjiSvg(
  res: Response,
  code: string
): Promise<string | null> {
  if (!res.ok) return null;
  const body = await res.text();
  // KanjiVG roots look like id="kvg:05c71" — reject empty / wrong payloads.
  return body.includes(`kvg:${code}`) ? body : null;
}

/**
 * Tries the local SVG first, then falls back to the CDN. Returns the SVG text
 * and the base uri it came from, or null if neither had it.
 */
export async function fetchKanjiSvg(
  kanji: string,
  signal: AbortSignal
): Promise<{ baseUri: string; svg: string } | null> {
  const code = kanjiSvgCode(kanji);

  for (const baseUri of [LOCAL_KANJI_SVG_BASE_URI, kanjiSvgBaseUri()]) {
    const res = await fetch(`${baseUri}${code}.svg`, { signal });
    const svg = await readKanjiSvg(res, code);
    if (svg != null) return { baseUri, svg };
  }

  return null;
}

/** Just the base uri `fetchKanjiSvg` found the SVG at. */
export async function resolveKanjiSvgBaseUri(
  kanji: string,
  signal: AbortSignal
): Promise<string | null> {
  return (await fetchKanjiSvg(kanji, signal))?.baseUri ?? null;
}
