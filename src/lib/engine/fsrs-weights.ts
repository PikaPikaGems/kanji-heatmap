export const formatWeights = (weights: readonly number[]) =>
  `[${weights.join(", ")}]`;

export type ParsedWeights =
  | { ok: true; weights: number[] }
  | { ok: false; error: string };

/** Accepts a JSON-ish list: optional brackets, commas and/or whitespace. */
export const parseWeights = (
  text: string,
  expectedCount: number
): ParsedWeights => {
  const tokens = text
    .replace(/^\s*\[/, "")
    .replace(/\]\s*$/, "")
    .split(/[\s,]+/)
    .filter((token) => token !== "");

  const weights: number[] = [];
  for (const token of tokens) {
    const weight = Number(token);
    if (!Number.isFinite(weight)) {
      return { ok: false, error: `"${token}" isn't a number.` };
    }
    weights.push(weight);
  }
  if (weights.length !== expectedCount) {
    return {
      ok: false,
      error: `Enter exactly ${expectedCount} numbers (found ${weights.length}).`,
    };
  }
  return { ok: true, weights };
};
