import type { ReactNode } from "react";
import { ErrorBoundary } from "@/components/error";
import { SmallUnexpectedErrorFallback } from "@/components/error/SmallUnexpectedErrorFallback";
import { SearchDrawerShell } from "@/components/common/BottomSheet";
import {
  RadicalScreenLayout,
  RadicalsResultsPreview,
  RadicalsSelected,
} from "./RadicalScreen";

/**
 * The drawer of a search by parts (radicals, glyphs, Parts (Scott)): the
 * buttons to pick from, what is picked, and a preview of the results.
 */
export const PartSearchDrawer = ({
  isOpen,
  onClose,
  title,
  description,
  noun,
  emptyTitle,
  missingKeyword,
  selected,
  onSelect,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  /** What the parts are called: "Glyphs Selected (2)". */
  noun: string;
  /** The heading while nothing is picked; "Select {noun}" by default. */
  emptyTitle?: string;
  /** Shown for a picked part with no keyword; null shows the part alone. */
  missingKeyword?: string | null;
  selected: string[];
  onSelect: (selected: string[]) => void;
  /** The buttons to pick from. */
  children: ReactNode;
}) => (
  <SearchDrawerShell
    isOpen={isOpen}
    onClose={onClose}
    title={title}
    description={description}
  >
    <ErrorBoundary fallback={<SmallUnexpectedErrorFallback />}>
      <RadicalScreenLayout
        noun={noun}
        emptyTitle={emptyTitle}
        count={selected.length}
        top={<ErrorBoundary>{children}</ErrorBoundary>}
        middle={
          <ErrorBoundary fallback={<SmallUnexpectedErrorFallback />}>
            <RadicalsSelected
              value={selected}
              missingKeyword={missingKeyword}
              onClick={(part) =>
                onSelect(selected.filter((other) => other !== part))
              }
            />
          </ErrorBoundary>
        }
        bottom={
          <ErrorBoundary fallback={<SmallUnexpectedErrorFallback />}>
            <RadicalsResultsPreview onClick={onClose} />
          </ErrorBoundary>
        }
      />
    </ErrorBoundary>
  </SearchDrawerShell>
);
