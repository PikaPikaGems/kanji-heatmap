// Fails when the kanji data was built from another kanji-glyph-graph commit
// than the one package.json pins. The parts graph and the stroke-order SVGs
// come from the package itself; kanji_parts.json, glyph_search.json and the
// stroke counts come from jp-misc-data's build of it. Bumping only one side
// would make them disagree.
//
//   pnpm run check:data-pin     (CI runs it)
//
// scripts/data-built-from.json is written by jp-misc-data's
// `pnpm run copy-to-kanji-heatmap`, together with the data. Never edit it.
import fs from "node:fs";

const PACKAGE = "kanji-glyph-graph";
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

const pinned = readJson("package.json").dependencies[PACKAGE];
const builtFrom = readJson("scripts/data-built-from.json")[PACKAGE];

if (pinned !== builtFrom) {
  console.error(
    [
      `The kanji data was built from another ${PACKAGE} than package.json pins.`,
      `  package.json:                 ${pinned}`,
      `  scripts/data-built-from.json: ${builtFrom}`,
      "Pin the same commit in jp-misc-data's kanji-heatmap-build-2, then build",
      "and copy the data (its README, “From kanji-glyph-graph”).",
    ].join("\n")
  );
  process.exit(1);
}
console.log(`The kanji data matches the pinned ${PACKAGE}.`);
