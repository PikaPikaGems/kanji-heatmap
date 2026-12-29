import { useId } from "react";
import {
  ACTIVITY_KIND_GROUPS,
  ACTIVITY_KIND_FILTER_LABELS,
  ALL_ACTIVITY_KINDS,
  ActivityKindFilters,
} from "@/lib/activity";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toggleOrAll } from "@/lib/toggle-or-all";

const KindCheckbox = ({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) => (
  <div className="flex items-center gap-2">
    <Checkbox id={id} checked={checked} onCheckedChange={onChange} />
    <Label htmlFor={id} className="text-xs font-semibold cursor-pointer">
      {label}
    </Label>
  </div>
);

/**
 * The heatmap's activity checkboxes in groups like the practice menu's
 * (Kanji Mastery, with Items Added, and Practice Games). Unchecking the last
 * one of both groups checks them all again.
 */
export const ActivityKindFiltersRow = ({
  filters,
  onChange,
}: {
  filters: ActivityKindFilters;
  onChange: (filters: ActivityKindFilters) => void;
}) => {
  const idBase = useId();
  const checked = ALL_ACTIVITY_KINDS.filter((kind) => filters[kind]);
  return (
    <div className="flex flex-col items-center gap-3">
      {ACTIVITY_KIND_GROUPS.map(({ heading, kinds }) => (
        <fieldset key={heading} className="flex flex-col items-center">
          <legend className="mb-1.5 text-[10px] font-bold tracking-wider text-center uppercase text-muted-foreground">
            {heading}
          </legend>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {kinds.map((kind) => (
              <KindCheckbox
                key={kind}
                id={`${idBase}-${kind}`}
                label={ACTIVITY_KIND_FILTER_LABELS[kind]}
                checked={filters[kind]}
                onChange={() => {
                  const next = toggleOrAll(ALL_ACTIVITY_KINDS, checked, kind);
                  onChange(
                    Object.fromEntries(
                      ALL_ACTIVITY_KINDS.map((k) => [k, next.includes(k)])
                    ) as ActivityKindFilters
                  );
                }}
              />
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
};
