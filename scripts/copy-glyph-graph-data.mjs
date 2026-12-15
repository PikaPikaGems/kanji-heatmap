// Puts kanji-glyph-graph's files where the app loads them:
//
//   data/*.json         → public/glyph-graph/  (the parts graph modal, ~60 KB
//                         gzipped in all, at /glyph-graph/<code>.json)
//   kanjivg-svg/*.svg   → public/svg/          (the stroke-order drawings, at
//                         /svg/<code>.svg; public/svg/font-tiles/ is ours and
//                         stays)
//
// The package is installed from GitHub, pinned to a commit in package.json;
// update the pin to update the files. The data build (KH parts, stroke counts)
// must pin the same commit, so the drawings match the counts.
import fs from "node:fs";
import path from "node:path";

const PACKAGE = "node_modules/kanji-glyph-graph";
const GRAPH_FROM = `${PACKAGE}/data`;
const GRAPH_DEST = "public/glyph-graph";
const SVG_FROM = `${PACKAGE}/kanjivg-svg`;
const SVG_DEST = "public/svg";
const KANJI_SVG = /^[0-9a-f]{5}\.svg$/;

for (const from of [GRAPH_FROM, SVG_FROM]) {
  if (!fs.existsSync(from)) {
    console.error(`[glyph-graph] ${from} is missing: run pnpm install.`);
    process.exit(1);
  }
}

fs.rmSync(GRAPH_DEST, { recursive: true, force: true });
fs.cpSync(GRAPH_FROM, GRAPH_DEST, { recursive: true });

fs.mkdirSync(SVG_DEST, { recursive: true });
for (const name of fs.readdirSync(SVG_DEST)) {
  if (KANJI_SVG.test(name)) fs.rmSync(path.join(SVG_DEST, name));
}
const svgs = fs.readdirSync(SVG_FROM).filter((name) => KANJI_SVG.test(name));
for (const name of svgs) {
  fs.copyFileSync(path.join(SVG_FROM, name), path.join(SVG_DEST, name));
}

console.log(
  `[glyph-graph] copied ${fs.readdirSync(GRAPH_DEST).length} files to ${GRAPH_DEST}/ and ${svgs.length} SVGs to ${SVG_DEST}/`
);
