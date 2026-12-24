// Lists the characters the app shows as kanji parts that none of its fonts
// can draw. Those would show as the device's own glyph, or as an empty box
// where the device has none.
//
// .kanji-font draws a character with the picked font, or else the first of
// its fallbacks that has it (src/JFonts.css). The fallbacks always load, so
// a character is covered when one of them has it.
//
//   pnpm run check:part-glyphs          list what no fallback can draw;
//                                       fails when one of our own parts is
//                                       (CI runs it)
//   node scripts/part-glyphs.mjs --needed
//                                       print the characters the parts font
//                                       must hold (scripts/build-parts-font.py)
//   node scripts/part-glyphs.mjs --needed-extra
//                                       the same for the extra parts font:
//                                       what the parts font lacks too
import fs from "node:fs";
import path from "node:path";
import * as fontkit from "fontkit";
import { appFontFaces, kanjiFontFallbacks } from "./lib/japanese-fonts.mjs";

/** The family of public/font/KHPartsSans-Regular.subset.woff2. */
const PARTS_FONT = "KH Parts Sans";
/** The family of public/font/KHPartsSansExtra-Regular.subset.woff2. */
const EXTRA_FONT = "KH Parts Sans Extra";
const JSON_DIR = "public/json/v2";
const GRAPH_DIR = "node_modules/kanji-glyph-graph/data";

// Kanji, radicals and CJK strokes: the characters that show as parts.
const PART_CHAR = /\p{Script=Han}|[⺀-⿟㇀-㇯]/u;

/** Every part character in a JSON value, keys included. */
const partChars = (value, out = new Set()) => {
  if (typeof value === "string") {
    for (const char of value) if (PART_CHAR.test(char)) out.add(char);
  } else if (Array.isArray(value)) {
    for (const item of value) partChars(item, out);
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      partChars(key, out);
      partChars(item, out);
    }
  }
  return out;
};

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

/** The parts graph's nodes, less each kanji's stroke kinds ("t"). */
const graphChars = () => {
  if (!fs.existsSync(GRAPH_DIR)) {
    console.error(`${GRAPH_DIR} is missing: run pnpm install.`);
    process.exit(1);
  }
  const out = new Set();
  for (const name of fs.readdirSync(GRAPH_DIR)) {
    if (!name.endsWith(".json")) continue;
    const graph = readJson(path.join(GRAPH_DIR, name));
    delete graph.t;
    partChars(graph, out);
  }
  return out;
};

const json = (name) => readJson(`${JSON_DIR}/${name}.json`);

// Ours fail the check; the outside sources (Component Breakdown) only show.
const SOURCES = [
  {
    name: "KH parts and sound parts",
    ours: true,
    chars: () => partChars(json("kanji_parts")),
  },
  {
    name: "Part popovers (components.json)",
    ours: true,
    chars: () => partChars(Object.keys(json("components"))),
  },
  {
    name: "Glyph search",
    ours: true,
    chars: () => partChars(json("glyph_search")),
  },
  { name: "Radicals", ours: true, chars: () => partChars(json("radicals")) },
  {
    name: "Radical popovers",
    ours: true,
    chars: () => partChars(Object.keys(json("radical_popover_text"))),
  },
  { name: "Parts graph", ours: true, chars: graphChars },
  {
    name: "Outside: kanji_structures.json",
    ours: false,
    chars: () => partChars(json("kanji_structures")),
  },
  {
    name: "Outside: kanji_decomposition.json",
    ours: false,
    chars: () => partChars(json("kanji_decomposition")),
  },
  {
    name: "Outside: sphmn_components.json",
    ours: false,
    chars: () => partChars(json("sphmn_components")),
  },
];

const faces = appFontFaces();
const fallbacks = kanjiFontFallbacks();
const neededExtra = process.argv.includes("--needed-extra");
const needed = neededExtra || process.argv.includes("--needed");
// Each parts font is built from what the fonts before it lack: the parts font
// from what the picked fonts lack, the extra one from what that lacks too.
const skipped = neededExtra
  ? [EXTRA_FONT]
  : needed
    ? [PARTS_FONT, EXTRA_FONT]
    : [];
const families = fallbacks.filter((family) => !skipped.includes(family));
const fonts = families.map((family) => fontkit.openSync(faces.get(family)));
const drawable = (char) =>
  fonts.some((font) => font.hasGlyphForCodePoint(char.codePointAt(0)));

const sources = SOURCES.map((source) => ({
  ...source,
  missing: [...source.chars()].filter((char) => !drawable(char)),
}));

if (needed) {
  const all = new Set(sources.flatMap((source) => source.missing));
  process.stdout.write([...all].sort().join(""));
  process.exit(0);
}

const code = (char) =>
  `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;

console.log(`Fonts checked: ${families.join(", ")}`);
for (const { name, missing } of sources) {
  console.log(`${name}: ${missing.length} not drawable`);
  for (const char of missing) console.log(`  ${code(char)} ${char}`);
}
const oursMissing = sources.some(({ ours, missing }) => ours && missing.length);
if (oursMissing) {
  console.error(
    "Some of our parts have no glyph: run scripts/build-parts-font.py."
  );
  process.exit(1);
}
