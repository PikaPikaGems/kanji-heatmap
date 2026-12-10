import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

import {
  KanjiStructuralDataLorenzi,
  KanjiStructuralDataKanjium,
  KanjiStructuralDataYagays,
  KanjiStructuralDataScott,
} from "./StructuralCategory";
import { ReactNode } from "react";
import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import {
  similarKanjiSourceLinks,
  structureSourceLinks,
} from "@/lib/external-links";
import { OriginalKanjiComponentBreakdown } from "./OriginalComponentBreakdown";
import { useSimilarKanjis } from "@/kanji-worker/kanji-worker-hooks";
import { dedupe } from "@/lib/utils";
import { GenericPopover } from "@/components/common/GenericPopover";
import { GlobalKanjiLink } from "@/components/dependent/routing/global-links";
import { useResolvedComponent } from "./use-resolved-component";
import { TableCellFixed } from "./TableCellFixed";
import { Accordion } from "@/components/ui/accordion";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";

const TableCellGrow = ({ children }: { children: ReactNode }) => (
  <TableCell className="pl-3">{children}</TableCell>
);

// Every similar kanji is a kanji, even one outside the main set (which
// PartComponentLink would show as an unlinked part), so always link it.
const SimilarKanjiLink = ({ kanji }: { kanji: string }) => {
  const resolved = useResolvedComponent(kanji);
  return <GlobalKanjiLink kanji={kanji} keyword={resolved?.keyword ?? "..."} />;
};

/** Five per row at most, so the grid is 5 × 2 at most. */
const MAX_SIMILAR_KANJI = 10;

// A big kanji button that opens a popover with its kanji link.
const KanjiPopoverButton = ({ kanji }: { kanji: string }) => (
  <GenericPopover
    trigger={
      <button
        type="button"
        className="flex items-center justify-center text-5xl transition-colors border-2 border-dotted size-[4.5rem] kanji-font rounded-2xl hover:border-solid hover:border-neon-accent"
      >
        {kanji}
      </button>
    }
    content={
      <div className="p-2">
        <SimilarKanjiLink kanji={kanji} />
      </div>
    }
  />
);

/** Up to ten look-alikes, five per row, fewer on narrow screens. */
const SimilarKanjis = ({ similars }: { similars: string[] }) => (
  <>
    <div className="flex flex-wrap gap-2 py-2 max-w-[25rem] animate-fade-in">
      {similars.map((similarKanji) => (
        <KanjiPopoverButton key={similarKanji} kanji={similarKanji} />
      ))}
    </div>
    <PrimaryDataSources links={similarKanjiSourceLinks} />
  </>
);

/** The kanji's parts as each of the five sources breaks it down. */
export const ComponentBreakdown = ({ kanji }: { kanji: string }) => (
  <>
    <Table key={kanji} className="border-b animate-fade-in">
      <TableBody>
        <TableRow className="text-left">
          <TableCellFixed className="w-px sm:w-px pr-0 whitespace-nowrap text-[10px] text-muted-foreground">
            (kanjium)
          </TableCellFixed>
          <TableCellGrow>
            <KanjiStructuralDataKanjium kanji={kanji} />
          </TableCellGrow>
        </TableRow>
        <TableRow className="text-left">
          <TableCellFixed className="w-px sm:w-px pr-0 whitespace-nowrap text-[10px] text-muted-foreground">
            (hlorenzi)
          </TableCellFixed>
          <TableCellGrow>
            <KanjiStructuralDataLorenzi kanji={kanji} />
          </TableCellGrow>
        </TableRow>
        <TableRow className="text-left">
          <TableCellFixed className="w-px sm:w-px pr-0 whitespace-nowrap text-[10px] text-muted-foreground">
            (yagays)
          </TableCellFixed>
          <TableCellGrow>
            <KanjiStructuralDataYagays kanji={kanji} />
          </TableCellGrow>
        </TableRow>
        <TableRow className="text-left">
          <TableCellFixed className="w-px sm:w-px pr-0 whitespace-nowrap text-[10px] text-muted-foreground">
            (ScottOglesby)
          </TableCellFixed>
          <TableCellGrow>
            <KanjiStructuralDataScott kanji={kanji} />
          </TableCellGrow>
        </TableRow>
        <TableRow className="text-left">
          <TableCellFixed className="w-px sm:w-px pr-0 whitespace-nowrap text-[10px] text-muted-foreground">
            (TopoKanji)
          </TableCellFixed>
          <TableCellGrow>
            <div className="flex w-full text-left justify-left">
              <OriginalKanjiComponentBreakdown
                kanji={kanji}
                showNotAvailable={true}
              />
            </div>
          </TableCellGrow>
        </TableRow>
      </TableBody>
    </Table>
    <PrimaryDataSources links={structureSourceLinks} />
  </>
);

const COMPONENT_BREAKDOWN = "Component Breakdown";
const VISUALLY_SIMILAR = "Visually Similar Kanji";

/**
 * Component Breakdown and Visually Similar Kanji (only when the kanji has
 * look-alikes), each its own collapsible part like the dashboard's
 * subsections. Both start open.
 */
export const StructureInfo = ({ kanji }: { kanji: string }) => {
  const similar = useSimilarKanjis(kanji);
  const similars = dedupe(similar.data ?? []).slice(0, MAX_SIMILAR_KANJI);

  return (
    <Accordion
      type="multiple"
      defaultValue={[COMPONENT_BREAKDOWN, VISUALLY_SIMILAR]}
      className="pl-4 text-left"
    >
      <SubsectionAccordionItem title={COMPONENT_BREAKDOWN}>
        <ComponentBreakdown kanji={kanji} />
      </SubsectionAccordionItem>
      {similars.length > 0 && (
        <SubsectionAccordionItem title={VISUALLY_SIMILAR}>
          <SimilarKanjis key={kanji} similars={similars} />
        </SubsectionAccordionItem>
      )}
    </Accordion>
  );
};
