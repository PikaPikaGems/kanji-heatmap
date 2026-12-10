import type { CardType, ReviewPileItemView } from "engine-contract";
import type { PracticeItem } from "@/components/shared-practice";
import { toPracticeWord } from "@/components/shared-practice/build-deck";
import {
  useGetKanjiInfoFn,
  useIsKanjiWorkerReady,
  useWorkerQuery,
} from "@/kanji-worker/kanji-worker-hooks";
import KANJI_WORKER_SINGLETON from "@/kanji-worker/kanji-worker-promise-wrapper";
import { cardWord } from "@/lib/engine/card-types";
import {
  retiredPileWords,
  retiredWord,
  toPileWords,
  type RetiredWord,
} from "@/lib/engine/retired-words";
import { snapshotValue } from "@/lib/engine/store-cache";
import { REVIEW_PILE_ALL_KEY } from "@/lib/engine/use-due-count";
import { useEngineQuery } from "@/lib/engine/use-engine-query";
import {
  findAnchorWord,
  type AnchorWordBasics,
} from "@/lib/kanji/anchor-words";
import { useGetAnchorWordsFn } from "@/providers/kanji-representative-word-hooks";

/**
 * What a due card shows.
 * - `review`: the game card, graded as usual. `retired` when its word is no
 *   longer one of the kanji's anchor words.
 * - `no-reading`: a reading card whose word is no longer an anchor word and
 *   has no reading in our data either, so an answer can't be checked.
 */
export type MasteryCard =
  | { kind: "review"; item: PracticeItem; retired: RetiredWord | null }
  | { kind: "no-reading"; item: PracticeItem; retired: RetiredWord };

/**
 * The game card for each due card of the review pile. A card asks about the
 * word its pile item was added with (the engine's `ActiveReview.word`). That
 * word's readings and gloss come from the kanji's anchor words, or, once it
 * is no longer one of them, from the word files by the word itself.
 *
 * `getCard` is null until the kanji data, the pile and those words have
 * loaded. It returns null for a card that can't be shown at all: a reading
 * card whose word is still an anchor word but has no reading.
 */
export const useMasteryItemLookup = () => {
  const getAnchorWords = useGetAnchorWordsFn();
  const getKanjiInfo = useGetKanjiInfoFn();
  const pile = snapshotValue(
    useEngineQuery(REVIEW_PILE_ALL_KEY, (api) => api.reviews.pile.watchAll())
  );

  /** The kanji's anchor words now, as a pile item would store them. */
  const currentWords = (kanji: string) => {
    const anchors = getAnchorWords?.(kanji);
    return anchors ? toPileWords(anchors) : null;
  };
  // Pile words that are no longer anchor words, looked up by the word itself.
  const oldWords =
    getAnchorWords && pile
      ? pile.flatMap((item) =>
          retiredPileWords(item, currentWords(item.kanji)).map(
            ({ word }) => word
          )
        )
      : null;
  const retiredBasics = useRetiredWordBasics(oldWords);

  if (
    getAnchorWords == null ||
    getKanjiInfo == null ||
    pile == null ||
    retiredBasics == null
  ) {
    return { getCard: null, wordFor: null };
  }

  const basicsFor = (kanji: string, word: string): AnchorWordBasics =>
    findAnchorWord(getAnchorWords(kanji), word) ??
    retiredBasics[word] ?? { word, readings: [], englishGloss: "" };

  const pileItem = (kanji: string): ReviewPileItemView | undefined =>
    pile.find((item) => item.kanji === kanji);

  /** The word a card of the kanji asks about, from the pile. */
  const wordFor = (kanji: string, cardType: CardType): string | null => {
    const item = pileItem(kanji);
    return item ? cardWord(item, cardType) : null;
  };

  const getCard = (
    kanji: string,
    cardType: CardType,
    word: string
  ): MasteryCard | null => {
    const basics = basicsFor(kanji, word);
    // The writing game shows the secondary word next to the main one.
    const secondaryWord = pileItem(kanji)?.secondary?.word;
    const secondary =
      cardType === "writing" && secondaryWord
        ? toPracticeWord(basicsFor(kanji, secondaryWord))
        : null;
    const item: PracticeItem = {
      kanji,
      ...toPracticeWord(basics),
      keyword: getKanjiInfo(kanji)?.keyword || "...",
      fontIndex: null,
      ...(secondary ? { secondary } : {}),
    };
    const retired = retiredWord(kanji, word, currentWords(kanji));

    // Writing asks for the kanji itself, so it never needs the reading.
    if (cardType === "writing" || basics.readings.length > 0) {
      return { kind: "review", item, retired };
    }
    if (retired == null) return null;
    return { kind: "no-reading", item, retired };
  };

  return { getCard, wordFor };
};

const requestWorker = KANJI_WORKER_SINGLETON.request;

/**
 * Readings and glosses of these words, by word; words in neither word file
 * are left out. Null while `words` is null and until the first answer. A
 * changed list keeps the last answer while it loads, so a round in progress
 * never loses its lookup.
 */
const useRetiredWordBasics = (words: string[] | null) => {
  const ready = useIsKanjiWorkerReady();
  const key = words ? [...new Set(words)].sort().join("\n") : null;
  const { data } = useWorkerQuery<Record<string, AnchorWordBasics>>(
    ready && key != null
      ? () =>
          key === ""
            ? Promise.resolve({})
            : requestWorker({ type: "word-basics", payload: key.split("\n") })
      : null,
    [ready, key]
  );
  return key == null ? null : (data ?? null);
};
