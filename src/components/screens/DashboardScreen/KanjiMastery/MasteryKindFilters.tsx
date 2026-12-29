import type { MasteryCardKind } from "@/lib/engine/mastery-metrics";
import { ShownCheckboxes } from "@/components/common/ShownCheckboxes";
import { KIND_TITLES, MASTERY_CARD_KINDS } from "./mastery-tally";

const KIND_OPTIONS = MASTERY_CARD_KINDS.map((key) => ({
  key,
  label: KIND_TITLES[key],
}));

export type MasteryKindFilter = Record<MasteryCardKind, boolean>;

/**
 * Which card types get a card, like the activity filters' checkboxes. The
 * last one checked can't be unchecked, so at least one card always shows.
 */
export const MasteryKindFilters = ({
  shown,
  onChange,
}: {
  shown: MasteryKindFilter;
  onChange: (kind: MasteryCardKind, checked: boolean) => void;
}) => (
  <ShownCheckboxes
    options={KIND_OPTIONS}
    shown={shown}
    onChange={onChange}
    lastTitle="At least one card type stays shown"
    className="justify-center mb-3"
  />
);
