import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { PostMessageResponseType } from "@/lib/kanji/kanji-worker-types";

/**
 * Exercises the worker's message dispatch: the reply envelope, error handling
 * and request isolation. The worker module installs `self.onmessage` when it
 * is imported, so the test drives it exactly as the browser would.
 *
 * Fetches are served from public/json/v2 so the handlers work on real data.
 */

const posted: PostMessageResponseType[] = [];

const readFile = (...segments: string[]) =>
  fs.readFileSync(path.join(process.cwd(), ...segments), "utf8");

/** Records which datasets the worker actually fetched, in order. */
const fetched: string[] = [];

// Every dataset now comes from the generated v2 directory.
const V2_FILES = [
  "kanji_main.json",
  "kanji_extended_general.json",
  "kanji_parts.json",
  "kanji_words.json",
  "word_readings.json",
  "word_meanings.json",
  "word_tags.json",
  "word_ranks.json",
  "components.json",
  "radicals.json",
  "kanji_decomposition.json",
  "similar_kanjis.json",
  "kanji_structures.json",
  "kanji_reading_details.json",
];

const send = (id: number, type: string, payload?: unknown) => {
  (self.onmessage as (event: { data: unknown }) => void)({
    data: { id, data: { type, payload } },
  });
};

/** Resolves once every pending microtask/fetch chain has settled. */
const settle = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
  for (let i = 0; i < 12; i++) await Promise.resolve();
};

const replyFor = (id: number) => posted.find((message) => message.id === id);

beforeAll(async () => {
  vi.stubGlobal("fetch", (input: string) => {
    const file = V2_FILES.find((name) => input === `/json/v2/${name}`);
    if (file == null) {
      return Promise.reject(new Error(`unexpected fetch: ${input}`));
    }
    fetched.push(file);
    return Promise.resolve({
      ok: true,
      json: () => JSON.parse(readFile("public", "json", "v2", file)),
    });
  });

  vi.spyOn(self, "postMessage").mockImplementation(((
    message: PostMessageResponseType
  ) => {
    posted.push(message);
  }) as typeof self.postMessage);

  // Silence the worker's own error logging; the assertions read `posted`.
  vi.spyOn(console, "error").mockImplementation(() => {});

  await import("./kanji-worker");
  await settle();
});

afterEach(() => {
  posted.length = 0;
});

describe("lazy datasets", () => {
  it("fetches nothing but the main info until a request needs more", () => {
    // The worker starts loading kanji_main at module load; everything else
    // waits for a request that actually reads it.
    expect(fetched).toEqual(["kanji_main.json"]);
  });

  it("fetches the components file only when the snapshot is requested", async () => {
    send(2, "init");
    await settle();

    expect(fetched).toContain("components.json");
    expect(fetched).not.toContain("kanji_words.json");
    expect(fetched).not.toContain("kanji_parts.json");
  });

  it("fetches hover datasets only on the first hover request", async () => {
    expect(fetched).not.toContain("kanji_parts.json");

    send(3, "kanji-hover", "五");
    await settle();

    expect(fetched).toContain("kanji_parts.json");
    expect(fetched).toContain("kanji_words.json");
    expect(fetched).toContain("word_meanings.json");
  });

  it("does not refetch a dataset it already has", async () => {
    const before = fetched.filter((f) => f === "kanji_parts.json");

    send(4, "kanji-hover", "六");
    await settle();

    expect(fetched.filter((f) => f === "kanji_parts.json")).toHaveLength(
      before.length
    );
  });

  it("does not fetch the detail-section datasets until asked", async () => {
    // Both back one collapsed accordion each. Opening a kanji drawer must not
    // pull them; only expanding the section does.
    expect(fetched).not.toContain("kanji_structures.json");
    expect(fetched).not.toContain("kanji_reading_details.json");

    send(6, "kanji-structure", "朝");
    await settle();

    expect(fetched).toContain("kanji_structures.json");
    expect(fetched).not.toContain("kanji_reading_details.json");
  });

  it("does not need the meanings file for a non-text search", async () => {
    expect(fetched).not.toContain("kanji_extended_general.json");

    send(5, "search-result-count", {
      textSearch: { type: "keyword", text: "" },
      filterSettings: {
        strokeRange: { min: 1, max: 99 },
        jlpt: [],
        jouyouGrade: [],
        freq: { source: "none", rankRange: { min: 1, max: 99999 } },
        bookmarkedOnly: false,
        withAnchorWordsOnly: false,
      },
      sortSettings: { primary: "strokes", secondary: "none" },
    });
    await settle();

    expect(replyFor(5)?.response.status).toBe("COMPLETED");
    expect(fetched).not.toContain("kanji_extended_general.json");
  });
});

describe("reply envelope", () => {
  it("answers a successful request with COMPLETED and the handler's data", async () => {
    send(10, "retrieve-vocab-info", "一部");
    await settle();

    expect(replyFor(10)?.response).toMatchObject({
      requestType: "retrieve-vocab-info",
      status: "COMPLETED",
    });
    expect(replyFor(10)?.response.data).toMatchObject({ word: "一部" });
  });

  it("echoes the request id so out-of-order replies can be matched up", async () => {
    send(21, "retrieve-vocab-info", "一部");
    send(22, "retrieve-vocab-info", "一人");
    await settle();

    expect(replyFor(21)?.response.data).toMatchObject({ word: "一部" });
    expect(replyFor(22)?.response.data).toMatchObject({ word: "一人" });
  });

  it("answers an unknown request type with ERRORED rather than silence", async () => {
    send(30, "not-a-real-request", "payload");
    await settle();

    expect(replyFor(30)?.response.status).toBe("ERRORED");
    expect(replyFor(30)?.response.error?.message).toContain("Not implemented");
  });

  it("reports a missing payload instead of throwing", async () => {
    send(40, "kanji-similar");
    await settle();

    expect(replyFor(40)?.response.status).toBe("ERRORED");
    expect(replyFor(40)?.response.error?.message).toContain(
      "One of them is missing"
    );
  });
});

describe("handler errors", () => {
  it("fails only the offending request and keeps serving the next one", async () => {
    send(50, "kanji-hover", "🐟"); // not a kanji we have data for
    send(51, "kanji-hover", "一");
    await settle();

    expect(replyFor(50)?.response.status).toBe("ERRORED");
    expect(replyFor(50)?.response.error?.message).toContain(
      "No information about this Kanji"
    );
    expect(replyFor(51)?.response.status).toBe("COMPLETED");
  });

  it("names the failing request in the error message", async () => {
    send(60, "kanji-hover", "🐟");
    await settle();

    expect(replyFor(60)?.response.error?.message).toContain(
      "request:kanji-hover failed"
    );
  });
});

describe("data handlers", () => {
  it("hands the main thread the snapshot it renders from", async () => {
    send(70, "init");
    await settle();

    const data = replyFor(70)?.response.data as {
      mainInfoMap: Record<string, unknown>;
      componentsMap: Record<string, { k?: string; s?: string[] }>;
    };
    expect(Object.keys(data.mainInfoMap)).toHaveLength(2426);
    expect(data.mainInfoMap["一"]).toMatchObject({
      keyword: "one",
      jlpt: "n5",
      strokes: 1,
    });
    expect(data.mainInfoMap["一"]).not.toHaveProperty("repWord");
    expect(data.componentsMap["𠦝"].s).toEqual(["ちょう", "かん"]);
  });

  it("sends each kanji's main word, its readings and its secondary word", async () => {
    send(75, "anchor-index");
    await settle();

    const index = replyFor(75)?.response.data as Record<
      string,
      { word: string; reading: string; secondary: string }
    >;
    expect(index["一"]).toEqual({
      word: "一",
      reading: "いち・ひと",
      secondary: "一つ",
    });
    expect(Object.keys(index)).toHaveLength(2426);
  });

  it("assembles a hover payload with its sample vocabulary", async () => {
    send(90, "kanji-hover", "一");
    await settle();

    const data = replyFor(90)?.response.data as {
      keyword: string;
      mainVocab: { first: { word: string; meaning: string } };
    };
    expect(data.keyword).toBe("one");
    expect(data.mainVocab.first.word).toBe("一部");
    expect(data.mainVocab.first.meaning).toContain("one part");
  });

  it("assembles a general payload with katakana onyomi", async () => {
    send(95, "kanji-general", "朝");
    await settle();

    const data = replyFor(95)?.response.data as {
      allOn: string[];
      meanings: string[];
      jlpt: string;
    };
    expect(data.allOn).toEqual(["チョウ"]);
    expect(data.meanings).toContain("morning");
    expect(data.jlpt).toBe("n4");
  });

  it("returns null vocab info for an unknown word", async () => {
    send(100, "retrieve-vocab-info", "not-a-word");
    await settle();

    expect(replyFor(100)?.response.data).toBeNull();
  });

  it("serves the whole similar map from the same dataset as a single lookup", async () => {
    send(105, "kanji-similar", "五");
    await settle();
    const single = replyFor(105)?.response.data as string[];

    const fetchesBefore = fetched.filter(
      (f) => f === "similar_kanjis.json"
    ).length;

    send(106, "similar-map");
    await settle();

    const map = replyFor(106)?.response.data as Record<string, string[]>;
    // Game.tsx used to download this file itself alongside the worker copy.
    expect(fetched.filter((f) => f === "similar_kanjis.json")).toHaveLength(
      fetchesBefore
    );
    // The per-kanji request returns the same kanji, only reordered.
    expect([...single].sort()).toEqual([...map["五"]].sort());
  });

  it("lists similar kanji most similar first, kanji outside kanji_main included", async () => {
    send(110, "kanji-similar", "栗");
    await settle();

    // 粟 is not in kanji_main.
    expect(replyFor(110)?.response.data).toEqual([
      "粟",
      "乗",
      "東",
      "要",
      "果",
      "察",
      "菜",
      "票",
      "柔",
      "桑",
      "県",
    ]);
  });

  const searchSettings = (text: string) => ({
    textSearch: { type: "keyword" as const, text },
    filterSettings: {
      strokeRange: { min: 1, max: 99 },
      jlpt: [],
      jouyouGrade: [],
      freq: { source: "none" as const, rankRange: { min: 1, max: 99999 } },
      bookmarkedOnly: false,
      withAnchorWordsOnly: false,
    },
    sortSettings: { primary: "none" as const, secondary: "none" as const },
  });

  it("counts every kanji when the search is unrestricted", async () => {
    send(120, "search-result-count", searchSettings(""));
    await settle();

    expect(replyFor(120)?.response.status).toBe("COMPLETED");
    expect(replyFor(120)?.response.data).toBe(2426);
  });

  it("sorts by every sort key using only the main info", async () => {
    // The whole point of moving strokes/grade/wk/kklc/rtk into kanji_main is
    // that a URL-driven sort works at first paint without the extended file.
    for (const primary of ["strokes", "grade", "wk-level", "rtk-index"]) {
      posted.length = 0;
      send(200, "search", {
        ...searchSettings(""),
        sortSettings: { primary, secondary: "none" },
      });
      await settle();

      expect(replyFor(200)?.response.status, primary).toBe("COMPLETED");
      const { kanjis } = replyFor(200)?.response.data as { kanjis: string[] };
      expect(kanjis, primary).toHaveLength(2426);
    }
  });

  it("orders a stroke-count sort ascending", async () => {
    send(210, "search", {
      ...searchSettings(""),
      sortSettings: { primary: "strokes", secondary: "none" },
    });
    await settle();

    const { kanjis } = replyFor(210)?.response.data as { kanjis: string[] };
    const main = JSON.parse(
      readFile("public", "json", "v2", "kanji_main.json")
    ) as Record<string, [string, string, string, number, number[], number]>;
    const strokes = kanjis.slice(0, 50).map((kanji) => main[kanji][5]);

    expect(strokes).toEqual([...strokes].sort((a, b) => a - b));
  });

  it("expands the merged structures file into named per-source fields", async () => {
    send(140, "kanji-structure", "朝");
    await settle();

    // 朝 has all five sources; short keys hl/ka/sc/ya/tk must arrive named.
    expect(replyFor(140)?.response.data).toEqual({
      hlorenzi: { type: "kaii" },
      kanjium: ["月", null, "朝", "⿰", "Compound ideograph"],
      scott: ["龺", "月"],
      yagays: ["十", "早", "月"],
      topoKanji: ["十", "早", "月"],
    });
  });

  it("reports a source absent from an entry as null, not undefined", async () => {
    // Coverage per source is 2,061–2,356 of 2,426, so gaps are the norm. The
    // section renders null as "no info"; undefined would survive the structured
    // clone as a missing key instead.
    const structures = JSON.parse(
      readFile("public", "json", "v2", "kanji_structures.json")
    ) as Record<string, Record<string, unknown>>;
    const withGap = Object.keys(structures).find(
      (kanji) => structures[kanji].sc == null
    )!;

    send(145, "kanji-structure", withGap);
    await settle();

    const entry = replyFor(145)?.response.data as Record<string, unknown>;
    expect(entry.scott).toBeNull();
    expect(Object.keys(entry).sort()).toEqual([
      "hlorenzi",
      "kanjium",
      "scott",
      "topoKanji",
      "yagays",
    ]);
  });

  it("answers null for a kanji the structures file does not cover", async () => {
    send(146, "kanji-structure", "🐟");
    await settle();

    expect(replyFor(146)?.response.status).toBe("COMPLETED");
    expect(replyFor(146)?.response.data).toBeNull();
  });

  it("expands reading details into named fields", async () => {
    send(150, "kanji-reading-details", "朝");
    await settle();

    expect(replyFor(150)?.response.data).toEqual([
      { reading: "チョウ", type: "ON", frequency: "↔", example_word: "朝食" },
      { reading: "あさ", type: "KUN", frequency: "↑", example_word: "朝" },
    ]);
  });

  it("answers null rather than an empty list when a kanji has no readings", async () => {
    // 292 kanji are absent from the dataset; the section shows "no info" for
    // null but would render an empty table for [].
    const readings = JSON.parse(
      readFile("public", "json", "v2", "kanji_reading_details.json")
    ) as Record<string, unknown[]>;
    const uncovered = Object.keys(
      JSON.parse(readFile("public", "json", "v2", "kanji_main.json")) as Record<
        string,
        unknown
      >
    ).find((kanji) => readings[kanji] == null)!;

    send(151, "kanji-reading-details", uncovered);
    await settle();

    expect(replyFor(151)?.response.status).toBe("COMPLETED");
    expect(replyFor(151)?.response.data).toBeNull();
  });

  it("runs a keyword search and returns the matching kanji", async () => {
    send(130, "search", searchSettings("water"));
    await settle();

    expect(replyFor(130)?.response.status).toBe("COMPLETED");
    const data = replyFor(130)?.response.data as { kanjis: string[] };
    expect(data.kanjis).toContain("水");
  });
});
