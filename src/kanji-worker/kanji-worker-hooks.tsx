import { DependencyList, useEffect, useMemo, useState } from "react";
import KANJI_WORKER_SINGLETON from "@/kanji-worker/kanji-worker-promise-wrapper";
import { useContextWithCatch } from "../providers/helpers";

import { SearchSettings } from "@/lib/settings/settings";
import {
  GeneralKanjiItem,
  HoverItemReturnData,
  KanjiInfoRequestType,
} from "@/lib/kanji/kanji-info-types";
import { createContext } from "react";
import { useSearchSettings } from "@/providers/search-settings-hooks";
import {
  GetBasicKanjiInfo,
  SearchRequest,
  SearchResponse,
  SoundPartInfo,
} from "@/lib/kanji/kanji-worker-types";
import type { GlyphDrawerEntry } from "@/lib/glyph-search";
import type { RadicalPopoverDetails, RadicalsRuntime } from "@/lib/radicals";
import type { AnchorIndex } from "@/lib/kanji/anchor-words";
import { isKanji } from "@/lib/utils";
import { useClientFilteredKanjis } from "@/hooks/use-client-list-filters";
import { useShowIndonesianMeanings } from "@/hooks/use-show-indonesian-meanings";

export const IsReadyContext = createContext<boolean>(false);
export const GetBasicKanjiInfoContext = createContext<GetBasicKanjiInfo | null>(
  null
);
export const RadicalsContext = createContext<RadicalsRuntime | null>(null);
/** Every kanji's main word, its readings and secondary word; null until loaded. */
export const AnchorIndexContext = createContext<AnchorIndex | null>(null);

const requestWorker = KANJI_WORKER_SINGLETON.request;

type Status = "idle" | "loading" | "error" | "success";

interface QueryState<T> {
  status: Status;
  data?: T;
  error?: unknown;
}

/**
 * Shared machinery for every worker-backed hook below. Runs `run()` whenever
 * `deps` change and tracks {status, data, error}.
 *
 * The web worker does not guarantee that responses arrive in request order
 * (see kanji-worker-promise-wrapper). A per-effect `cancelled` flag drops any
 * response whose inputs are already stale, so a slow reply for an earlier
 * `deps` value can never clobber a fresher result. Effect deps double as the
 * request key, so an unchanged input never re-fires.
 *
 * Pass `run = null` to disable the query (empty / "none" inputs); the hook
 * resets to idle. `keepPreviousData` keeps the last data visible during the
 * next load (default true — avoids a flash of empty state between requests).
 * `initialData` seeds the first render, so a remount with an answer already in
 * hand renders it immediately instead of flashing a loading state.
 */
export const useWorkerQuery = <T,>(
  run: (() => Promise<T>) | null,
  deps: DependencyList,
  keepPreviousData = true,
  initialData?: T
): QueryState<T> => {
  const [state, setState] = useState<QueryState<T>>(
    initialData === undefined
      ? { status: "idle" }
      : { status: "success", data: initialData }
  );

  // Effect needed: dispatches a request to the web worker (external async
  // system) keyed to `deps`; the cancelled flag drops stale responses.
  useEffect(() => {
    if (run == null) {
      setState({ status: "idle", error: null });
      return;
    }

    let cancelled = false;
    setState((prev) => ({
      status: "loading",
      data: keepPreviousData ? prev.data : undefined,
    }));

    run()
      .then((data) => {
        if (!cancelled) {
          setState({ status: "success", data, error: null });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState((prev) => ({
            status: "error",
            data: keepPreviousData ? prev.data : undefined,
            error,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
    // `run` is recreated each render but is keyed by `deps`, which encode every
    // input it closes over; listing it would re-fire on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
};

/**
 * One word's answer from the worker, kept in `answers` once it arrives, so a
 * later mount has it on its first render. Popovers need that: content that
 * arrives after opening makes them grow and jump. Undefined while loading;
 * pass `run = null` to not ask.
 */
export const useRememberedWordQuery = <T,>(
  answers: Map<string, T>,
  word: string,
  run: (() => Promise<T>) | null
): T | undefined => {
  const known = run == null ? undefined : answers.get(word);
  const { data } = useWorkerQuery<T>(
    run != null && known === undefined
      ? () =>
          run().then((answer) => {
            answers.set(word, answer);
            return answer;
          })
      : null,
    [run != null, word],
    false
  );
  // Not `??`: a remembered null ("this word has none") is an answer.
  return known !== undefined ? known : data;
};

export const useIsKanjiWorkerReady = () => {
  const ready = useContextWithCatch(
    IsReadyContext,
    "KanjiWorker",
    "IsKanjiWorkerReady"
  );
  return ready;
};

export const useGetKanjiInfoFn = () => {
  const fn = useContextWithCatch(
    GetBasicKanjiInfoContext,
    "KanjiWorker",
    "GetKanjiInfoFn"
  );
  return fn;
};

export const useRadicals = () =>
  useContextWithCatch(RadicalsContext, "KanjiWorker", "Radicals");

/**
 * Search results keyed by the settings that produced them.
 *
 * The list screen unmounts on every route change, so returning to it used to
 * restart the query from scratch and show the loading skeleton again for a
 * result the worker had already computed. The data is static, so a previous
 * answer for identical settings is always still correct.
 */
const searchResultCache = new Map<string, SearchResponse>();

const searchCacheKey = (request: SearchRequest) => JSON.stringify(request);

/**
 * Adds "Show Indonesian kanji meanings" to the request, only for "meanings"
 * searches, so flipping the switch never re-runs any other search.
 */
const useSearchRequest = (searchSettings: SearchSettings) => {
  const [showIndonesian] = useShowIndonesianMeanings();
  const includeIndonesian =
    showIndonesian && searchSettings.textSearch.type === "meanings";
  const request: SearchRequest = { ...searchSettings, includeIndonesian };
  return { request, includeIndonesian };
};

export const useKanjiSearch = (searchSettings: SearchSettings) => {
  // ItemCountBadge (and similar) can mount before the worker is ready; the
  // query stays idle until then rather than racing initialisation.
  const ready = useIsKanjiWorkerReady();
  const { request, includeIndonesian } = useSearchRequest(searchSettings);
  const cacheKey = searchCacheKey(request);

  const state = useWorkerQuery<SearchResponse>(
    ready
      ? () =>
          requestWorker({
            type: "search",
            payload: request,
          }).then((response) => {
            searchResultCache.set(cacheKey, response);
            return response;
          })
      : null,
    [searchSettings, includeIndonesian, ready],
    true,
    searchResultCache.get(cacheKey)
  );

  return {
    status: state.status,
    data: state.data?.kanjis,
    additionalData: state.data?.possibleRadicals,
    error: (state.error as string | undefined) ?? null,
  };
};

export const useKanjiSearchCount = (searchSettings: SearchSettings) => {
  const ready = useIsKanjiWorkerReady();
  const { request, includeIndonesian } = useSearchRequest(searchSettings);

  const state = useWorkerQuery<number>(
    ready
      ? () =>
          requestWorker({
            type: "search-result-count",
            payload: request,
          })
      : null,
    [searchSettings, includeIndonesian, ready]
  );

  return {
    status: state.status,
    data: state.data,
    error: (state.error as string | undefined) ?? null,
  };
};

export const useKanjiInfo = (
  kanji: string,
  requestType: KanjiInfoRequestType | "none"
) => {
  const state = useWorkerQuery<HoverItemReturnData | GeneralKanjiItem>(
    requestType === "none"
      ? null
      : () =>
          requestType === "hover-card"
            ? requestWorker({ type: "kanji-hover", payload: kanji })
            : requestWorker({ type: "kanji-general", payload: kanji }),
    [kanji, requestType]
  );

  return {
    status: state.status,
    data: state.data ?? null,
    error: (state.error as { message: string } | undefined) ?? null,
  };
};

export const useKanjiSearchResult = () => {
  const searchSettings = useSearchSettings();
  const results = useKanjiSearch(searchSettings);
  const { data: clientFiltered, isLoading: clientFilterLoading } =
    useClientFilteredKanjis(results.data, searchSettings.filterSettings);

  // Bookmark / anchor-word filters run on the main thread after the worker
  // search; keep the list in a loading state until those sets are ready.
  if (clientFilterLoading) {
    return {
      ...results,
      data: undefined,
      status: "loading" as const,
    };
  }

  return {
    ...results,
    data: clientFiltered,
  };
};

/** What the worker knows about a vocabulary word. */
export interface VocabInfo {
  /** English gloss; "" when the word set has none. */
  meaning: string;
  /** Readings, "・"-joined; "" when unknown. */
  reading: string;
}

/** Readings and gloss for one word (anchor and sample words), from the kanji worker. */
export const useVocabDetails = (word: string) => {
  const state = useWorkerQuery<VocabInfo | null>(
    word
      ? () =>
          requestWorker({ type: "retrieve-vocab-info", payload: word }).then(
            (response) =>
              response == null
                ? null
                : { meaning: response.meaning, reading: response.reading }
          )
      : null,
    [word]
  );

  return {
    status: state.status,
    error:
      state.error == null
        ? null
        : state.error instanceof Error
          ? state.error
          : new Error(String(state.error)),
    vocabInfo: state.data ?? null,
  };
};

export const useWordKanjis = (word: string) => {
  const getKanjiInfo = useGetKanjiInfoFn();

  return useMemo(() => {
    if (!getKanjiInfo) {
      return [];
    }
    const uniqueKanjis = [...new Set((word || "").split("").filter(isKanji))];
    return uniqueKanjis.map((kanji) => ({
      kanji,
      keyword: getKanjiInfo(kanji)?.keyword || "Unknown",
    }));
  }, [word, getKanjiInfo]);
};

/**
 * The whole similar-kanji map, for callers that need to look up many kanji at
 * once. The worker already holds this dataset, so asking it avoids a second
 * download of the same file on the main thread.
 */
export const useSimilarKanjiMap = () => {
  const ready = useIsKanjiWorkerReady();

  const state = useWorkerQuery<Record<string, string[]>>(
    ready ? () => requestWorker({ type: "similar-map" }) : null,
    [ready]
  );

  return state.data;
};

/**
 * A radical's popover text and sounds. Fetched the first time a radical
 * popover opens; the worker keeps the file.
 */
export const useRadicalPopoverText = (radical: string) => {
  const ready = useIsKanjiWorkerReady();
  const state = useWorkerQuery<RadicalPopoverDetails | null>(
    ready && radical
      ? () => requestWorker({ type: "radical-popover-text", payload: radical })
      : null,
    [ready, radical],
    // Never show one radical's text in another radical's popover.
    false
  );
  return { status: state.status, data: state.data ?? null };
};

/**
 * How many kanji the radical search finds for a drawer radical, without
 * filters; null until known.
 */
export const useRadicalSearchCount = (radical: string) => {
  const ready = useIsKanjiWorkerReady();
  const state = useWorkerQuery<number>(
    ready
      ? () => requestWorker({ type: "radical-search-count", payload: radical })
      : null,
    [ready, radical],
    // Never show one radical's count for another radical.
    false
  );
  return state.data ?? null;
};

/** A sound part's kanji: which ones its hint is right for. */
export const useSoundPart = (part: string) => {
  const ready = useIsKanjiWorkerReady();
  const state = useWorkerQuery<SoundPartInfo | null>(
    ready ? () => requestWorker({ type: "sound-part", payload: part }) : null,
    [ready, part],
    // Never show one part's kanji for another part.
    false
  );
  return state.data ?? null;
};

export const useSimilarKanjis = (kanji: string) => {
  const state = useWorkerQuery<string[]>(
    kanji
      ? () =>
          requestWorker({
            type: "kanji-similar",
            payload: kanji,
          })
      : null,
    [kanji],
    // Reset to empty between kanji so the previous kanji's matches never show
    // for the next one.
    false
  );

  return {
    status: state.status,
    data: kanji ? state.data : [],
    error: state.error == null ? null : String(state.error),
  };
};

/** The glyph drawer: every glyph of our own breakdown, in most kanji first. */
export const useGlyphDrawer = () => {
  const ready = useIsKanjiWorkerReady();
  const state = useWorkerQuery<GlyphDrawerEntry[]>(
    ready ? () => requestWorker({ type: "glyph-drawer" }) : null,
    [ready]
  );
  return { status: state.status, data: state.data ?? null };
};

/**
 * The Parts (Scott) drawer: `[component, match count, strokes]`, most matches
 * first.
 */
export const useSphmnDrawer = () => {
  const ready = useIsKanjiWorkerReady();
  const state = useWorkerQuery<[string, number, number | null][]>(
    ready ? () => requestWorker({ type: "sphmn-drawer" }) : null,
    [ready]
  );
  return { status: state.status, data: state.data ?? null };
};
