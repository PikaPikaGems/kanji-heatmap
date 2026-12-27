import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

import {
  KanjiStructuralDataLorenzi,
  KanjiStructuralDataKanjium,
  KanjiStructuralDataList,
} from "./StructuralCategory";
import { ReactNode } from "react";
import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import {
  similarKanjiSourceLinks,
  structureSourceLinks,
} from "@/lib/external-links";
import { useSimilarKanjiList } from "./use-similar-kanji-list";
import { GenericPopover } from "@/components/common/GenericPopover";
import { GlobalKanjiLink } from "@/components/dependent/routing/global-links";
import { useResolvedComponent } from "./use-resolved-component";
import { TableCellFixed } from "./TableCellFixed";
import { Accordion } from "@/components/ui/accordion";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";
import { PartsGraph } from "./PartsGraph";
import {
  cnKanjiKeywordTile,
  KanjiKeywordTileContent,
} from "@/components/common/KanjiKeywordTile";
import { cn } from "@/lib/utils";

const TableCellGrow = ({ children }: { children: ReactNode }) => (
  <TableCell className="pl-3">{children}</TableCell>
);

// Every similar kanji is a kanji, even one outside the main set (which
// PartComponentLink would show as an unlinked part), so always link it.
const SimilarKanjiLink = ({ kanji }: { kanji: string }) => {
  const resolved = useResolvedComponent(kanji);
  return <GlobalKanjiLink kanji={kanji} keyword={resolved?.keyword ?? "..."} />;
};

// A look-alike, its kanji in a dotted box with its keyword underneath; the
// whole tile is a button that opens a popover with its kanji link.
const KanjiPopoverButton = ({ kanji }: { kanji: string }) => (
  <GenericPopover
    trigger={
      <button type="button" className={cn(cnKanjiKeywordTile, "group")}>
        <KanjiKeywordTileContent kanji={kanji} boxed />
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
    <div className="flex flex-wrap py-2 gap-x-2 gap-y-5 max-w-[25rem] animate-fade-in">
      {similars.map((similarKanji) => (
        <KanjiPopoverButton key={similarKanji} kanji={similarKanji} />
      ))}
    </div>
    <PrimaryDataSources links={similarKanjiSourceLinks} />
  </>
);

/** The kanji's parts as each of the five outside sources breaks it down. */
const ComponentBreakdown = ({ kanji }: { kanji: string }) => (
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
            <KanjiStructuralDataList kanji={kanji} source="yagays" />
          </TableCellGrow>
        </TableRow>
        <TableRow className="text-left">
          <TableCellFixed className="w-px sm:w-px pr-0 whitespace-nowrap text-[10px] text-muted-foreground">
            (ScottOglesby)
          </TableCellFixed>
          <TableCellGrow>
            <KanjiStructuralDataList kanji={kanji} source="scott" />
          </TableCellGrow>
        </TableRow>
        <TableRow className="text-left">
          <TableCellFixed className="w-px sm:w-px pr-0 whitespace-nowrap text-[10px] text-muted-foreground">
            (TopoKanji)
          </TableCellFixed>
          <TableCellGrow>
            <KanjiStructuralDataList kanji={kanji} source="topoKanji" />
          </TableCellGrow>
        </TableRow>
      </TableBody>
    </Table>
    <PrimaryDataSources links={structureSourceLinks} />
  </>
);

const PARTS_GRAPH = "Kanji Parts Breakdown";
const VISUALLY_SIMILAR = "Visually Similar Kanji";
const COMPONENT_BREAKDOWN = "Component Breakdown (External)";

/**
 * Kanji Parts Breakdown (the card's parts graph panel), Visually
 * Similar Kanji (only when the kanji has look-alikes) and Component
 * Breakdown, each its own collapsible part like the dashboard's
 * subsections. The first two start open; the outside sources start closed.
 */
export const StructureInfo = ({ kanji }: { kanji: string }) => {
  const similars = useSimilarKanjiList(kanji);

  return (
    <Accordion
      type="multiple"
      defaultValue={[PARTS_GRAPH, VISUALLY_SIMILAR]}
      className="pl-4 text-left"
    >
      <SubsectionAccordionItem title={PARTS_GRAPH}>
        {/* Keyed: another kanji starts with a fresh view. */}
        <PartsGraph key={kanji} kanji={kanji} />
      </SubsectionAccordionItem>
      {similars.length > 0 && (
        <SubsectionAccordionItem title={VISUALLY_SIMILAR}>
          <SimilarKanjis key={kanji} similars={similars} />
        </SubsectionAccordionItem>
      )}
      <SubsectionAccordionItem title={COMPONENT_BREAKDOWN}>
        <ComponentBreakdown kanji={kanji} />
      </SubsectionAccordionItem>
    </Accordion>
  );
};
