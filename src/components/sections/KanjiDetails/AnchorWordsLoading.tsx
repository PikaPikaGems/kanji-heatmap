import type { ReactNode } from "react";
import { Bone } from "@/components/common/Bone";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { TableCellFixed } from "./TableCellFixed";

/*
 * What an anchor word's fields show until they load: a soft pulsing shape
 * where each value goes, so a field that is loading never looks empty ("-")
 * and little moves when the values arrive.
 */

/** Holds the bones' place at once, but shows them only if loading takes a beat. */
const Bones = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2 animate-[fade-in_0.2s_ease-out_200ms_both]">
    {children}
  </div>
);

export const ReadingsBone = () => (
  <Bones>
    <Bone className="w-24 h-9 m-1 rounded-full sm:h-11" />
  </Bones>
);

export const GlossBone = () => (
  <Bones>
    {/* Two lines, as most glosses on a phone. */}
    <Bone className="w-full h-4 my-0.5 rounded-full" />
    <Bone className="w-24 h-4 my-0.5 rounded-full" />
  </Bones>
);

export const TagsBone = () => (
  <Bones>
    {["w-12", "w-24", "w-16", "w-20", "w-14", "w-20"].map((width, i) => (
      <Bone key={i} className={cn("h-[22px] rounded-full", width)} />
    ))}
  </Bones>
);

export const BadgeBone = () => (
  <Bones>
    <Bone className="w-20 h-[22px] m-1 rounded-full" />
  </Bones>
);

/**
 * The whole section before even its code or the word index has loaded, in the
 * loaded section's own layout. `word` shows when it is already known.
 */
export const AnchorWordsLoading = ({
  word,
  hasTabs = false,
  inModal = false,
}: {
  word?: string;
  /** Room for the Main / Secondary tabs. */
  hasTabs?: boolean;
  inModal?: boolean;
}) => {
  const rows: { label: string; content: ReactNode }[] = [
    {
      label: "Word",
      content: word ? (
        <span
          lang="ja"
          className="inline-block px-4 py-3 text-4xl border border-dashed rounded-2xl kanji-font"
        >
          {word}
        </span>
      ) : (
        <Bones>
          <Bone dotted className="w-28 h-[66px] rounded-2xl" />
        </Bones>
      ),
    },
    { label: "Readings", content: <ReadingsBone /> },
    { label: "Gloss", content: <GlossBone /> },
    { label: "Tags", content: <TagsBone /> },
    { label: "Flags", content: <BadgeBone /> },
    { label: "Tier", content: <BadgeBone /> },
  ];

  return (
    <div role="status" aria-label="Loading anchor words">
      {hasTabs && <Bone className="w-64 h-10 mb-2 rounded-full" />}
      <div className={cn(!inModal && "pl-4")}>
        <p
          className={cn(
            "font-medium",
            inModal ? "p-2 text-xl" : "py-3 text-sm font-semibold"
          )}
        >
          General Information
        </p>
        <Table className="table-fixed">
          <TableBody>
            {rows.map(({ label, content }) => (
              <TableRow key={label} className="text-left">
                <TableCellFixed className="w-28 text-[10px] uppercase">
                  {label}
                </TableCellFixed>
                <TableCell className="min-w-0">{content}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
