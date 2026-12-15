// The app's Japanese fonts as src/JFonts.css declares them, for the scripts
// that read the font files (build-font-tiles.mjs, part-glyphs.mjs).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

export const JFONTS_CSS = "src/JFonts.css";
const require = createRequire(path.resolve("package.json"));

/** font-family → woff2 path for every @font-face in a stylesheet. */
const fontFaces = (cssPath) => {
  const css = fs.readFileSync(cssPath, "utf8");
  const faces = new Map();
  for (const [, body] of css.matchAll(/@font-face\s*{([^}]*)}/g)) {
    const family = body.match(/font-family:\s*['"]([^'"]+)['"]/)?.[1];
    const url = body.match(/url\(["']?([^"')]+\.woff2)["']?\)/)?.[1];
    if (!family || !url) continue;
    const file = url.startsWith("/")
      ? path.join("public", url)
      : path.join(path.dirname(cssPath), url);
    faces.set(family, file);
  }
  return faces;
};

/** font-family → woff2 path for JFonts.css and the stylesheets it imports. */
export const appFontFaces = () => {
  const css = fs.readFileSync(JFONTS_CSS, "utf8");
  const faces = fontFaces(JFONTS_CSS);
  for (const [, spec] of css.matchAll(/@import\s+["']([^"']+)["']/g)) {
    const file = spec.startsWith(".")
      ? path.join(path.dirname(JFONTS_CSS), spec)
      : require.resolve(spec);
    for (const [family, woff2] of fontFaces(file)) faces.set(family, woff2);
  }
  return faces;
};

/** The fonts the user can pick, in the picker's order (the last :root block). */
export const pickableFonts = () => {
  const css = fs.readFileSync(JFONTS_CSS, "utf8");
  const roots = [...css.matchAll(/:root\s*{([^}]*)}/g)];
  return [
    ...roots.at(-1)[1].matchAll(/--jap-font-\d+:\s*["']([^"']+)["']/g),
  ].map(([, name]) => name);
};

/**
 * The fonts .kanji-font falls back to after the picked one, in order: the
 * names in its font-family that have an @font-face (not the system ones).
 */
export const kanjiFontFallbacks = () => {
  const css = fs.readFileSync(JFONTS_CSS, "utf8");
  const list = css.match(/\.kanji-font\s*{[^}]*font-family:([^;]+);/)?.[1];
  if (!list) throw new Error(`No .kanji-font font-family in ${JFONTS_CSS}`);
  const faces = appFontFaces();
  return [...list.matchAll(/["']([^"']+)["']/g)]
    .map(([, name]) => name)
    .filter((name) => faces.has(name));
};
