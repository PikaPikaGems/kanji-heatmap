import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type ShownOption<K extends string> = {
  key: K;
  label: string;
  /** Why there is nothing to show for it, e.g. "no 2nd word". */
  unavailable?: string;
};

/**
 * A row of checkboxes for what a view shows. The last one checked can't be
 * unchecked, so there is always something to see.
 */
export const ShownCheckboxes = <K extends string>({
  options,
  shown,
  onChange,
  lastTitle,
  className,
}: {
  options: readonly ShownOption<K>[];
  shown: Record<K, boolean>;
  onChange: (key: K, checked: boolean) => void;
  /** Tooltip saying why the last one checked is disabled. */
  lastTitle: string;
  className?: string;
}) => {
  const idBase = useId();
  const checkedCount = options.filter(({ key }) => shown[key]).length;
  return (
    <div
      className={cn("flex flex-wrap items-center gap-x-5 gap-y-2", className)}
    >
      {options.map(({ key, label, unavailable }) => {
        const id = `${idBase}-${key}`;
        const isLast = shown[key] && checkedCount === 1;
        return (
          <div key={key} className="flex items-center gap-2">
            <Checkbox
              id={id}
              checked={shown[key]}
              disabled={isLast || unavailable != null}
              onCheckedChange={(v) => onChange(key, v === true)}
            />
            <Label
              htmlFor={id}
              className="text-xs font-semibold cursor-pointer"
              title={isLast ? lastTitle : undefined}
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
