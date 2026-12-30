import { useEffect, useState } from "react";
import { useOpenedParam } from "@/hooks/routing-hooks";
import { safeReadJson } from "@/lib/storage";

/** One key for every game: only one end screen is on the screen at a time. */
const STORAGE_KEY = "game-end-screen";

/** Bump when what a game saves changes shape, so old saves are ignored. */
const VERSION = 1;

/** Counted from when the round ended or a kanji was last opened from it. */
const MAX_AGE_MS = 30 * 60_000;

type SavedEndScreen = {
  version: number;
  game: string;
  savedAt: number;
  value: unknown;
};

/**
 * Whether this page is the one the browser loaded, not one reached by a link
 * inside the app. A game picked from the menu starts at its start screen.
 */
const isLoadedPage = () => {
  const [navigation] = performance.getEntriesByType("navigation");
  if (!navigation) return true;
  try {
    return new URL(navigation.name).pathname === window.location.pathname;
  } catch {
    return true;
  }
};

const readEndScreen = <T>(game: string): T | null => {
  const saved = safeReadJson<SavedEndScreen | null>(STORAGE_KEY, null);
  if (saved?.version !== VERSION || saved.game !== game) return null;
  if (Date.now() - saved.savedAt > MAX_AGE_MS || !isLoadedPage()) return null;
  return saved.value as T;
};

const forgetEndScreen = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // Blocked storage never saved one.
    console.warn("Couldn't clear the saved end screen", error);
  }
};

const saveEndScreen = (game: string, value: unknown) => {
  const saved: SavedEndScreen = {
    version: VERSION,
    game,
    savedAt: Date.now(),
    value,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Full or blocked: a reload shows the start screen. Drop what is there,
    // or it would bring back an earlier round.
    forgetEndScreen();
  }
};

/**
 * What the game's end screen showed before the page reloaded, or null.
 * iPhones drop a home-screen app from memory while a website is open on top
 * of it, and reload it afterwards. Read once, for the game's first state.
 */
export const useRestoredEndScreen = <T>(game: string): T | null =>
  useState(() => readEndScreen<T>(game))[0];

/**
 * Remembers the end screen while it shows. Pass null on every other screen:
 * starting a round, going back to the start screen or leaving the game
 * forgets it; only a reload doesn't. `value` must survive JSON.
 */
export const useRememberEndScreen = (game: string, value: object | null) => {
  // Opening a kanji saves again, so its time limit starts over.
  const openedKanji = useOpenedParam();
  const json = value && JSON.stringify(value);

  // Needed: keeps localStorage (an external system) matching the screen. No
  // simpler way: the screen can also end by leaving the page, and a round's
  // "not saved" error arrives after it has ended.
  useEffect(() => {
    if (json == null) return;
    saveEndScreen(game, JSON.parse(json));
    return forgetEndScreen;
  }, [game, json, openedKanji]);
};
