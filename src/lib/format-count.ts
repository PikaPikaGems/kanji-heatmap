/** Full count with grouping separators, e.g. 7434 → "7,434". */
export const formatRawCount = (n: number) => n.toLocaleString("en-US");

/**
 * Abbreviated counts for the tightest layouts:
 * 7434 → "7.4k", 10100 → "10.1k", 101234 → "101k".
 * Values under 1000 stay as they are.
 */
export const formatShortCount = (n: number) => {
  if (n < 1000) return formatRawCount(n);

  const thousands = n / 1000;
  if (n >= 100_000) {
    return `${Math.round(thousands)}k`;
  }

  const rounded = Math.round(thousands * 10) / 10;
  const body = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${body}k`;
};

/** formatShortCount, marked as rounded: 7434 → "~7.4k", 999 → "999". */
export const formatCompactCount = (n: number) =>
  n < 1000 ? formatRawCount(n) : `~${formatShortCount(n)}`;

/** Count rounded down to the hundred, for approximate labels: 1944 → "1,900+". */
export const formatApproxCount = (n: number) =>
  `${formatRawCount(Math.floor(n / 100) * 100)}+`;

/**
 * Rough size for download labels, two significant digits:
 * 937_833 → "~940 KB", 1_147_796 → "~1.1 MB", 9_877_476 → "~9.9 MB".
 */
export const formatApproxBytes = (bytes: number) => {
  const rounded = Number(bytes.toPrecision(2));
  const [value, unit] =
    rounded >= 1_000_000
      ? [rounded / 1_000_000, "MB"]
      : [rounded / 1_000, "KB"];
  return `~${Number(value.toPrecision(2))} ${unit}`;
};

/**
 * `count` as a share of `total`: whole percents, one decimal under 10%
 * (0.4%, 3.8%, 17%), and "0%" when there is nothing to share.
 */
export const formatShare = (count: number, total: number) => {
  if (total === 0 || count === 0) return "0%";
  const value = (count / total) * 100;
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}%`;
};
