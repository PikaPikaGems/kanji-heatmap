import { LEVEL_COLORS } from "@/lib/level-colors";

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
    color: string;
    label: string;
    cnBorder: string;
    cnTint: string;
  }
> = {
  n1: { ...LEVEL_COLORS.rust, label: "N1" },
  n2: { ...LEVEL_COLORS.pink, label: "N2" },
  n3: { ...LEVEL_COLORS.skyBlue, label: "N3" },
  n4: { ...LEVEL_COLORS.green, label: "N4" },
  n5: { ...LEVEL_COLORS.mint, label: "N5" },
  none: { ...LEVEL_COLORS.gray, label: "Not in JLPT" },
};

export const JLPTOptions = JLPT_TYPE_ARR.map((k) => {
  return {
    ...JLPTListItems[k],
    value: k,
  };
});

export const JLPTOptionsCount = JLPT_TYPE_ARR.length;
