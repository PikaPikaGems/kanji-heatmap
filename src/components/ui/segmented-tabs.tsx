import type { ReactNode } from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type SegmentedTabOption<T extends string> = {
  value: T;
  label: ReactNode;
  /** Accessible name and tooltip, for a tab that shows only an icon. */
  name?: string;
  disabled?: boolean;
};

/**
 * Pill-shaped tab switcher with a highlight that slides to the active tab
 * (the study notes' Edit Mode / View Mode switch). Put it inside a Radix
 * `Tabs` whose value is `value`.
 */
export const SegmentedTabsList = <T extends string>({
  value,
  options,
  label,
  compact = false,
  className,
}: {
  value: T;
  options: SegmentedTabOption<T>[];
  /** Accessible name of the tab list. */
  label: string;
  /** Shorter, narrower tabs with rounded corners (rows of icon tabs). */
  compact?: boolean;
  className?: string;
}) => {
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );

  return (
    <TabsList
      aria-label={label}
      className={cn(
        // Equal-width columns (as wide as the longest label), so the sliding
        // highlight, 1/n of the width, always lines up with the active tab.
        "relative inline-grid grid-flow-col auto-cols-fr p-0.5 border border-border bg-muted/70",
        compact ? "h-9 rounded-xl" : "h-10 rounded-full",
        className
      )}
    >
      <div className="absolute inset-0.5 pointer-events-none" aria-hidden>
        <div
          className={cn(
            "h-full transition-transform duration-300 ease-out shadow-sm bg-background",
            compact ? "rounded-[10px]" : "rounded-full"
          )}
          style={{
            width: `${100 / options.length}%`,
            transform: `translateX(${index * 100}%)`,
          }}
        />
      </div>
      {options.map((option) => (
        <TabsTrigger
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          aria-label={option.name}
          title={option.name}
          className={cn(
            "relative z-10 data-[state=active]:bg-transparent data-[state=active]:shadow-none",
            compact ? "px-2 rounded-[10px]" : "px-4 rounded-full"
          )}
        >
          {option.label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
};
