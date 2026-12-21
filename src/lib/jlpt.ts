import { JLPT_LEVEL_COLORS } from "@/lib/level-colors";

export const JLPT_TYPE_ARR = ["n5", "n4", "n3", "n2", "n1", "none"] as const;
export type JLTPTtypes = (typeof JLPT_TYPE_ARR)[number];

export const validJlpts: JLTPTtypes[] = JLPT_TYPE_ARR.filter(
  (jlpt) => jlpt !== "none"
);

export const JLPTRank: Record<JLTPTtypes, number> = {
  n5: 0,
  n4: 1,
  n3: 2,
  n2: 3,
  n1: 4,
  none: 5,
};

export const JLPTListItems: Record<
  JLTPTtypes,
  {
    cn: string;
    label: string;
    cnBorder: string;
    cnTint: string;
  }
> = {
  n1: { ...JLPT_LEVEL_COLORS.n1, label: "N1" },
  n2: { ...JLPT_LEVEL_COLORS.n2, label: "N2" },
  n3: { ...JLPT_LEVEL_COLORS.n3, label: "N3" },
  n4: { ...JLPT_LEVEL_COLORS.n4, label: "N4" },
  n5: { ...JLPT_LEVEL_COLORS.n5, label: "N5" },
  none: { ...JLPT_LEVEL_COLORS.none, label: "Not in JLPT" },
};

export const JLPTOptions = JLPT_TYPE_ARR.map((k) => {
  return {
    ...JLPTListItems[k],
    value: k,
  };
});

export const JLPTOptionsCount = JLPT_TYPE_ARR.length;
