/**
 * Turns `value` on or off in a group that always keeps something on: turning
 * the last one off turns the whole group back on. Keeps the order of `all`.
 */
export const toggleOrAll = <T>(
  all: readonly T[],
  on: readonly T[],
  value: T
): T[] => {
  const next = all.filter((v) =>
    v === value ? !on.includes(v) : on.includes(v)
  );
  return next.length > 0 ? next : [...all];
};
