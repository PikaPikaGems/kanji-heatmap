// Puts kanji-glyph-graph's files where the app loads them:
//
//   data/*.json         → public/json/glyph-graph.json  (the parts graph, all
//                         kanji in one file by character, ~70 KB gzipped)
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
const GRAPH_DEST = "public/json/glyph-graph.json";
// Where the graphs were before, one file per kanji: cleared from old checkouts.
const OLD_GRAPH_DEST = "public/glyph-graph";
const SVG_FROM = `${PACKAGE}/kanjivg-svg`;
const SVG_DEST = "public/svg";
const KANJI_SVG = /^[0-9a-f]{5}\.svg$/;

for (const from of [GRAPH_FROM, SVG_FROM]) {
  if (!fs.existsSync(from)) {
    console.error(`[glyph-graph] ${from} is missing: run pnpm install.`);
    process.exit(1);
  }
}

fs.rmSync(OLD_GRAPH_DEST, { recursive: true, force: true });
const graphs = {};
for (const name of fs.readdirSync(GRAPH_FROM).sort()) {
  const code = /^([0-9a-f]{5})\.json$/.exec(name)?.[1];
  if (code == null) continue;
  graphs[String.fromCodePoint(parseInt(code, 16))] = JSON.parse(
    fs.readFileSync(path.join(GRAPH_FROM, name), "utf8")
  );
}
fs.mkdirSync(path.dirname(GRAPH_DEST), { recursive: true });
fs.writeFileSync(GRAPH_DEST, JSON.stringify(graphs));

fs.mkdirSync(SVG_DEST, { recursive: true });
for (const name of fs.readdirSync(SVG_DEST)) {
  if (KANJI_SVG.test(name)) fs.rmSync(path.join(SVG_DEST, name));
}
const svgs = fs.readdirSync(SVG_FROM).filter((name) => KANJI_SVG.test(name));
for (const name of svgs) {
  fs.copyFileSync(path.join(SVG_FROM, name), path.join(SVG_DEST, name));
}

console.log(
  `[glyph-graph] wrote ${Object.keys(graphs).length} kanji to ${GRAPH_DEST} and copied ${svgs.length} SVGs to ${SVG_DEST}/`
);
