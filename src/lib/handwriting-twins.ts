import TWIN_GROUPS from "./handwriting-twins.json";

/**
 * A character as a writing answer sees it: the answer itself when the two are
 * drawn the same (囗 or ロ for 口), otherwise the main kanji of its twins, or
 * the character unchanged. The groups come from the data build.
 */
export const countTwinAs = (char: string, answer: string): string => {
  const group = TWIN_GROUPS.find((chars) => chars.includes(char));
  if (group == null) return char;
  return group.includes(answer) ? answer : [...group][0]!;
};

/** Whether `answer`, or a character drawn the same, is one of `known`. */
export const isKnownWithTwins = (
  answer: string,
  isKnown: (char: string) => boolean
): boolean => {
  const group = TWIN_GROUPS.find((chars) => chars.includes(answer));
  return [...(group ?? answer)].some(isKnown);
};

/** The recognizer's guesses, best first, with twins counted as one. */
export const mergeTwins = (guesses: string[], answer: string): string[] => [
  ...new Set(guesses.map((guess) => countTwinAs(guess, answer))),
];
