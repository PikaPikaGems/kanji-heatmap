// Puts kanji-glyph-graph's data (one small JSON file per kanji, ~60 KB
// gzipped in all) into public/glyph-graph/, which the parts graph modal
// loads from at /glyph-graph/<code>.json. The package is installed from
// GitHub, pinned to a commit in package.json; update the pin to update the
// data.
import fs from "node:fs";

const FROM = "node_modules/kanji-glyph-graph/data";
const DEST = "public/glyph-graph";

if (!fs.existsSync(FROM)) {
  console.error(`[glyph-graph] ${FROM} is missing: run pnpm install.`);
  process.exit(1);
}
fs.rmSync(DEST, { recursive: true, force: true });
fs.cpSync(FROM, DEST, { recursive: true });
console.log(
  `[glyph-graph] copied ${fs.readdirSync(DEST).length} files to ${DEST}/`
);
