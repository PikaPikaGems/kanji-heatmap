import React, { useCallback, useRef } from "react";
import { useIsTouchDevice } from "@/hooks/use-is-touch-device";
import { useKanjiSearchResult } from "@/kanji-worker/kanji-worker-hooks";
import { RadicalBtn } from "./RadicalScreen";

export type PartGroup = {
  id: string;
  /** null for a list that isn't split into groups. */
  label: string | null;
  description?: string;
  parts: string[];
};

const GroupHeading = ({
  label,
  description,
}: {
  label: string;
  description?: string;
}) => (
  <div className="w-full px-1 pt-2 pb-1 text-xs text-center">
    <div className="font-bold uppercase text-foreground/60">{label}</div>
    {description && (
      <div className="mt-0.5 mb-1 text-muted-foreground">{description}</div>
    )}
  </div>
);

/**
 * The buttons of the glyph and Parts (Scott) drawers, in groups. Each is the
 * memoised RadicalBtn with one shared toggle handler, so a tap re-renders only
 * the buttons whose state changed, not all 900. Give it a `key` that changes
 * with the grouping, so the buttons fade in again.
 */
export const PartGroups = ({
  groups,
  soundHints,
  value,
  setValue,
}: {
  groups: PartGroup[];
  /** Parts to give a lime border. */
  soundHints?: Set<string>;
  value: Set<string>;
  setValue: (_: Set<string>) => void;
}) => {
  const { additionalData: possibleParts } = useKanjiSearchResult();
  const isTouchDevice = useIsTouchDevice();

  // Same pattern as RadicalScreenContent: a stable handler reading the
  // latest selection through a ref keeps RadicalBtn's memo working.
  const latest = useRef({ value, setValue });
  latest.current = { value, setValue };

  const handleToggle = useCallback(
    (
      part: string,
      e: React.MouseEvent<HTMLButtonElement, MouseEvent>
    ): void => {
      const { value: selected, setValue: commit } = latest.current;
      const next = new Set(selected);
      if (next.delete(part)) {
        e.currentTarget.blur();
      } else {
        next.add(part);
      }
      commit(next);
    },
    []
  );

  return (
    <div className="flex flex-wrap items-start justify-center w-full animate-fade-in">
      {groups.map(({ id, label, description, parts }) => (
        <React.Fragment key={id}>
          {label != null && (
            <GroupHeading
              label={`${label} (${parts.length})`}
              description={description}
            />
          )}
          {parts.map((part) => {
            const isSelected = value.has(part);
            return (
              <RadicalBtn
                key={part}
                isDisabled={
                  possibleParts != null &&
                  !isSelected &&
                  !possibleParts.has(part)
                }
                onToggle={handleToggle}
                radical={part}
                isSelected={isSelected}
                isSoundHint={soundHints?.has(part)}
                isTouchDevice={isTouchDevice}
              />
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );
};
