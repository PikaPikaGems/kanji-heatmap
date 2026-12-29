import { useContext, useMemo } from "react";
import {
  toAnchorWordBasics,
  withFrequencyTags,
  type AnchorIndex,
  type AnchorIndexEntry,
  type AnchorWordBasics,
  type KanjiAnchorWords,
} from "@/lib/kanji/anchor-words";

import type { WordsWithKanji } from "@/lib/kanji/kanji-worker-types";
import KANJI_WORKER_SINGLETON from "@/kanji-worker/kanji-worker-promise-wrapper";
import {
  AnchorIndexContext,
  useIsKanjiWorkerReady,
  useWorkerQuery,
} from "@/kanji-worker/kanji-worker-hooks";

/**
 * A kanji's main anchor word (its "representative word").
 *
 * The word and its reading are rendered by expanded grid tiles, so they come
 * in the anchor index the worker sends once right after startup
 * (kanji_words.json + word_readings.json). Glosses, tags, ranks and the
 * secondary word's details are only shown on detail surfaces and in games, so
 * they stay worker-side and are fetched on first use.
 */
export interface RepresentativeWordData {
  word: string;
  reading: string;
}

const requestWorker = KANJI_WORKER_SINGLETON.request;

/**
 * The anchor index lookup: a kanji's main word, its readings and its secondary
 * word ("" when none), or null when the kanji has no anchor word. The hook
 * returns null until the index has loaded.
 */
export type GetAnchorIndex = (kanji: string) => AnchorIndexEntry | null;

const lookupsByIndex = new WeakMap<AnchorIndex, GetAnchorIndex>();

/** Synchronous once loaded: safe to call during render. */
export const useGetAnchorIndexFn = (): GetAnchorIndex | null => {
  const index = useContext(AnchorIndexContext);
  if (index == null) return null;
  // One function per index, so callers that cache on it keep their cache.
  const cached = lookupsByIndex.get(index);
  if (cached) return cached;
  const lookup: GetAnchorIndex = (kanji) => index[kanji] ?? null;
  lookupsByIndex.set(index, lookup);
  return lookup;
};

/** A kanji's main word and its readings; null while loading and when it has none. */
export const useKanjiRepresentativeWord = (
  kanji: string
): RepresentativeWordData | null => {
  const entry = useGetAnchorIndexFn()?.(kanji);
  return entry ? { word: entry.word, reading: entry.reading } : null;
};

/**
 * The kanji `word` is an anchor word of (校 for 学校), or null when it isn't
 * one. No word is used by two kanji, and each has the kanji it belongs to.
 * Null until the anchor index has loaded.
 */
export const useAnchorWordKanji = (word: string): string | null => {
  const getAnchors = useGetAnchorIndexFn();
  if (getAnchors == null) return null;
  const owner = [...word].find((char) => {
    const entry = getAnchors(char);
    return entry?.word === word || entry?.secondary === word;
  });
  return owner ?? null;
};

/**
 * Until "loaded", only the main word and its readings are known (no secondary
 * word yet). "failed" stays that way: the word files couldn't be read.
 */
export type LoadingAnchorWords = KanjiAnchorWords & {
  status: "loading" | "loaded" | "failed";
};

/** An anchor word before its details arrive: the word and maybe its readings. */
const toUnloadedAnchorWord = (word: string, reading: string) =>
  withFrequencyTags(
    toAnchorWordBasics(word, reading, undefined),
    undefined,
    undefined
  );

/**
 * A kanji's anchor words with their glosses, tags, ranks and tiers. The main
 * word and its readings show at once (from the anchor index); the rest, and the
 * secondary word, fill in when the worker answers. Asks the worker for this
 * one kanji, so only use it where those fields are actually displayed.
 */
export const useKanjiAnchorWords = (
  kanji: string
): LoadingAnchorWords | null => {
  const ready = useIsKanjiWorkerReady();
  const base = useKanjiRepresentativeWord(kanji);

  const { data, status } = useWorkerQuery<KanjiAnchorWords | null>(
    ready && base != null
      ? () => requestWorker({ type: "kanji-anchor-words", payload: kanji })
      : null,
    [ready, kanji, base != null],
    false
  );

  if (base == null) return null;
  if (data != null && data.main.word === base.word) {
    return { ...data, status: "loaded" };
  }
  return {
    main: toUnloadedAnchorWord(base.word, base.reading),
    secondary: null,
    status: status === "error" ? "failed" : "loading",
  };
};

/**
 * `useKanjiAnchorWords` for a surface with a loading state of its own: while
 * loading, the secondary word is there too (the anchor index has it, but not
 * its readings), so nothing appears later. "no-index" until the anchor index
 * has loaded; null for a kanji without an anchor word.
 */
export const useAnchorWordsForDetails = (
  kanji: string
): LoadingAnchorWords | "no-index" | null => {
  const getAnchors = useGetAnchorIndexFn();
  const anchors = useKanjiAnchorWords(kanji);
  if (getAnchors == null) return "no-index";
  const secondary = getAnchors(kanji)?.secondary;
  if (anchors?.status !== "loading" || !secondary) return anchors;
  return { ...anchors, secondary: toUnloadedAnchorWord(secondary, "") };
};

/**
 * Every anchor or sample word, of any kanji, that has this kanji: its own and
 * other kanji's. Null while loading.
 */
export const useWordsWithKanji = (kanji: string): WordsWithKanji | null => {
  const ready = useIsKanjiWorkerReady();
  const { data } = useWorkerQuery<WordsWithKanji>(
    ready
      ? () => requestWorker({ type: "words-with-kanji", payload: kanji })
      : null,
    [ready, kanji],
    false
  );
  return data ?? null;
};

/**
 * One word's tags and tier (anchor and sample words), from the worker. Null
 * while loading and when the word has none.
 */
export const useWordTags = (word: string) => {
  const ready = useIsKanjiWorkerReady();
  const { data } = useWorkerQuery<{ tags: string[]; tier: string } | null>(
    ready ? () => requestWorker({ type: "word-tags", payload: word }) : null,
    [ready, word],
    false
  );
  return data ?? null;
};

/**
 * Anchor words (word, readings, gloss) for any kanji, looked up
 * synchronously — for a whole deck or review queue, where the per-kanji hook
 * above doesn't fit. `null` until the word files have loaded, and while
 * `enabled` is false (nothing is fetched).
 */
export const useGetAnchorWordsFn = (enabled = true) => {
  const ready = useIsKanjiWorkerReady() && enabled;

  const { data } = useWorkerQuery<
    Record<string, KanjiAnchorWords<AnchorWordBasics>>
  >(ready ? () => requestWorker({ type: "anchor-words-details" }) : null, [
    ready,
  ]);

  // Memo needed: practice decks memoize (and shuffle) on this function, so a
  // new one every render would rebuild and reshuffle the deck each render.
  return useMemo(() => {
    if (data == null) return null;
    return (kanji: string): KanjiAnchorWords<AnchorWordBasics> | null =>
      data[kanji] ?? null;
  }, [data]);
};

/**
 * Every kanji's sample words that are no kanji's anchor word (the Extra Words
 * deck). `null` until the word files have loaded, and while `enabled` is false
 * (nothing is fetched).
 */
export const useExtraWords = (
  enabled: boolean
): Record<string, AnchorWordBasics[]> | null => {
  const ready = useIsKanjiWorkerReady() && enabled;
  const { data } = useWorkerQuery<Record<string, AnchorWordBasics[]>>(
    ready ? () => requestWorker({ type: "extra-words" }) : null,
    [ready]
  );
  return data ?? null;
};
