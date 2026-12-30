import { useSyncExternalStore } from "react";

export type TileHintKind =
  | "bookmarked"
  | "unbookmarked"
  | "pile-added"
  | "pile-removed"
  | "no-word";

/** The middle of the tapped tile's top edge, in page coordinates. */
export type TileSpot = { x: number; y: number };

export type TileHint = TileSpot & {
  kanji: string;
  kind: TileHintKind;
  /** New for every hint, so the chip's animation replays. */
  key: number;
};

/**
 * What the last tap on an edit page did, while its chip shows. A store rather
 * than state beside the toggle: that would re-render every tile per hint.
 */
let hint: TileHint | null = null;
let lastKey = 0;
const listeners = new Set<() => void>();

const setHint = (next: TileHint | null) => {
  if (hint === next) return;
  hint = next;
  for (const listener of listeners) listener();
};

export const showTileHint = (next: Omit<TileHint, "key">) => {
  lastKey += 1;
  setHint({ ...next, key: lastKey });
};

export const clearTileHint = () => setHint(null);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useTileHint = () => useSyncExternalStore(subscribe, () => hint);

/**
 * Keeps the hint below the fixed control bar and its "2426 Items" badge, for
 * tiles in the first row or scrolled partly under the bar.
 */
const HINT_MIN_TOP_PX = 132;

/**
 * Where a tile's hint goes. Measure when it is tapped: the tile can scroll
 * out of the list before the hint shows.
 */
export const tileSpot = (tile: HTMLElement): TileSpot => {
  const { left, top, width } = tile.getBoundingClientRect();
  return {
    x: left + width / 2 + window.scrollX,
    y: Math.max(top, HINT_MIN_TOP_PX) + window.scrollY,
  };
};
