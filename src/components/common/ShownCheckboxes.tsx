import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toggleOrAll } from "@/lib/toggle-or-all";
import { cn } from "@/lib/utils";

export type ShownOption<K extends string> = {
  key: K;
  label: string;
  /** Why there is nothing to show for it, e.g. "no 2nd word". */
  unavailable?: string;
};

/**
 * A row of checkboxes for what a view shows. Unchecking the last one checks
 * them all again, so there is always something to see.
 */
export const ShownCheckboxes = <K extends string>({
  options,
  shown,
  onChange,
  className,
}: {
  options: readonly ShownOption<K>[];
  shown: Record<K, boolean>;
  /** Every available option that is now checked. */
  onChange: (checked: K[]) => void;
  className?: string;
}) => {
  const idBase = useId();
  const available = options
    .filter(({ unavailable }) => unavailable == null)
    .map(({ key }) => key);
  const checked = available.filter((key) => shown[key]);
  return (
    <div
      className={cn("flex flex-wrap items-center gap-x-5 gap-y-2", className)}
    >
      {options.map(({ key, label, unavailable }) => {
        const id = `${idBase}-${key}`;
        return (
          <div key={key} className="flex items-center gap-2">
            <Checkbox
              id={id}
              checked={shown[key]}
              disabled={unavailable != null}
              onCheckedChange={() =>
                onChange(toggleOrAll(available, checked, key))
              }
            />
            <Label
              htmlFor={id}
              className="text-xs font-semibold cursor-pointer"
            >
              {label}
              {unavailable && (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  ({unavailable})
                </span>
              )}
            </Label>
          </div>
        );
      })}
    </div>
  );
};
