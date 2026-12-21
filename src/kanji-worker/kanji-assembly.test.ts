import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { VocabExtendedInfo } from "@/lib/kanji/kanji-info-types";
import {
  ComponentsMap,
  GeneralInfoResponseType,
  KanjiMainInfo,
  KanjiPartsResponseType,
  MainKanjiInfoResponseType,
  WordMeaningsResponseType,
} from "@/lib/kanji/kanji-worker-types";
import type { KanjiWordsFile } from "@/lib/kanji/anchor-words";
import { decodeFurigana } from "@/lib/furigana";
import {
  transformToGeneralKanjiInfo,
  transformToHoverKanjiInfo,
  transformToMainKanjiInfo,
} from "./helpers";
import {
  extractKanjiGeneralData,
  extractKanjiHoverData,
} from "./kanji-assembly";

// Characterization tests: pin the EXACT hover/"general" payloads produced from
// the real production JSON. These snapshots were first recorded while the
// assembly still ran on the main thread against the v1 files, so they are what
// proves that moving the logic into the worker and regenerating the data did
// not change a single field consumers read.

const readV2 = <T>(name: string): T =>
  JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "public/json/v2", name), "utf8")
  ) as T;

const rawMain = readV2<MainKanjiInfoResponseType>("kanji_main.json");
const rawGeneral = readV2<GeneralInfoResponseType>(
  "kanji_extended_general.json"
);
const rawParts = readV2<KanjiPartsResponseType>("kanji_parts.json");
const components = readV2<ComponentsMap>("components.json");
const { aliases } = readV2<{ aliases: Record<string, string> }>(
  "radicals.json"
);
const rawWords = readV2<KanjiWordsFile>("kanji_words.json");
const rawMeanings = readV2<WordMeaningsResponseType>("word_meanings.json");

const mainInfoMap: Record<string, KanjiMainInfo> = {};
for (const kanji of Object.keys(rawMain)) {
  mainInfoMap[kanji] = transformToMainKanjiInfo(rawMain[kanji]);
}

// Mirrors what the worker's kanji-hover handler assembles before calling into
// the pure functions under test: a sample word is its furigana slot in
// kanji_words.json, with its gloss from word_meanings.json.
const vocabInfoFor = (furigana?: string) => {
  if (!furigana) return null;
  const wordPartDetails = decodeFurigana(furigana);
  const word = wordPartDetails.map(([text]) => text).join("");
  return { word, meaning: rawMeanings[word] ?? "", wordPartDetails };
};

const hoverDataFor = (kanji: string) => {
  const hoverInfo = transformToHoverKanjiInfo(rawParts[kanji]);
  const [, , sample1, sample2] = rawWords[kanji];
  const withVocab: typeof hoverInfo & VocabExtendedInfo = {
    ...hoverInfo,
    vocabInfo: {
      first: vocabInfoFor(sample1),
      second: vocabInfoFor(sample2),
    },
  };

  return extractKanjiHoverData(
    mainInfoMap[kanji],
    withVocab,
    mainInfoMap,
    components,
    aliases
  );
};

const generalDataFor = (kanji: string) =>
  extractKanjiGeneralData(
    mainInfoMap[kanji],
    transformToGeneralKanjiInfo(rawGeneral[kanji])
  );

describe("extractKanjiHoverData (characterization against real data)", () => {
  it("五: phonetic component that is itself a kanji", () => {
    const result = hoverDataFor("五");

    expect(result.phonetic?.phonetic).toBe("五");
    expect(result.phonetic?.isKanji).toBe(true);
    expect(result.phonetic?.keyword).toBe(mainInfoMap["五"].keyword);
    expect(result).toMatchSnapshot();
  });

  it("朝: phonetic is a non-kanji component", () => {
    const result = hoverDataFor("朝");

    expect(result.phonetic?.phonetic).toBe("𠦝");
    expect(result.phonetic?.isKanji).toBe(false);
    expect(result.phonetic?.keyword).toBe(components["𠦝"].k);
    expect(result).toMatchSnapshot();
  });

  it("薪: partsList has one entry per kanji of the sample word", () => {
    const result = hoverDataFor("薪");

    // Sample words never have katakana now (jp-misc-data), so 薪ストーブ became 薪炭.
    expect(result.mainVocab?.first?.word).toBe("薪炭");
    expect(result.mainVocab?.first?.partsList.map((p) => p.kanji)).toEqual([
      "薪",
      "炭",
    ]);
  });

  it("一: no phonetic, lists itself as its one part", () => {
    const result = hoverDataFor("一");

    expect(result.phonetic).toBeUndefined();
    expect(result.parts).toEqual([
      { part: "一", keyword: mainInfoMap["一"].keyword, isKanji: true },
    ]);
    expect(result).toMatchSnapshot();
  });

  it("入: okurigana dropped from partsList", () => {
    const result = hoverDataFor("入");

    // "入れる": れる has no keyword entry.
    expect(result.mainVocab?.first?.word).toBe("入れる");
    expect(result.mainVocab?.first?.partsList.map((p) => p.kanji)).toEqual([
      "入",
    ]);
  });

  it("六: parts mix kanji and non-kanji components", () => {
    const result = hoverDataFor("六");

    expect(result.parts).toEqual([
      { part: "亠", keyword: components["亠"].k, isKanji: false },
      { part: "八", keyword: mainInfoMap["八"].keyword, isKanji: true },
    ]);
    expect(result).toMatchSnapshot();
  });

  it("labels every part as kanji or component consistently with the maps", () => {
    // A part mislabelled as a kanji links to a kanji page that does not exist.
    for (const kanji of Object.keys(rawParts).slice(0, 400)) {
      for (const part of hoverDataFor(kanji).parts) {
        expect(part.isKanji, `${kanji} / ${part.part}`).toBe(
          mainInfoMap[part.part] != null
        );
      }
    }
  });

  it("payloads survive structured clone (worker postMessage safety)", () => {
    for (const kanji of ["五", "朝", "一", "六"]) {
      expect(() => structuredClone(hoverDataFor(kanji))).not.toThrow();
    }
  });
});

describe("extractKanjiGeneralData (characterization against real data)", () => {
  it("朝: allOn is katakana, allKun stays hiragana, jlpt comes from main info", () => {
    const result = generalDataFor("朝");

    expect(result.jlpt).toBe(mainInfoMap["朝"].jlpt);
    expect(result).toMatchSnapshot();
  });

  it("五: pinned payload", () => {
    const result = generalDataFor("五");

    expect(() => structuredClone(result)).not.toThrow();
    expect(result).toMatchSnapshot();
  });

  it("takes its numeric fields from the main info", () => {
    const result = generalDataFor("六");
    const main = mainInfoMap["六"];

    expect(result.strokes).toBe(main.strokes);
    expect(result.jouyouGrade).toBe(main.jouyouGrade);
    expect(result.wk).toBe(main.wk);
    expect(result.rtk).toBe(main.rtk);
    expect(result.kklcIndex).toBe(main.kklcIndex);
    expect(result.topoTwitterIndex).toBe(main.topoTwitterIndex);
  });
});
