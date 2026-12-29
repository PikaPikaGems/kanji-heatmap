import { GeneralKanjiItem } from "@/lib/kanji/kanji-info-types";
import { useNetworkState } from "@/hooks/use-network-state";
import { OfflineCard } from "@/components/error/OfflineCard";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";

import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PrimaryBadgeWithPopover } from "@/components/dependent/PrimaryBadgeWithPopover";
import { DottedSeparator } from "@/components/ui/dotted-separator";

import { BasicLoading } from "@/components/common/BasicLoading";

import { KanjiReadingBadge } from "@/components/dependent/kana/KanjiReadingBadge";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { ShowAllBadge } from "@/components/common/ShowAllBadge";
import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { JouyouGradeBadge } from "@/components/common/JouyouGradeBadge";
import { GenericPopover } from "@/components/common/GenericPopover";
import { InfoIcon } from "@/components/icons";
import { ExternalTextLink } from "@/components/common/ExternalTextLink";
import { OrderDisclaimer } from "@/components/common/OrderDisclaimer";
import {
  jitenMoeFn,
  jpdbFn,
  kanshudoFn,
  otherOutLinks,
} from "@/lib/external-links";
import { KanjiActions } from "@/components/dependent/site-wide/KanjiActionBtns";
import { TableCellFixed } from "./TableCellFixed";
import { useIndonesianMeanings } from "@/providers/indonesian-meanings-hooks";
import { useShowIndonesianMeanings } from "@/hooks/use-show-indonesian-meanings";
import { IndonesianMeaningsCredit } from "@/components/common/IndonesianMeaningsCredit";
import { useIsPhoneticOnyomi } from "@/hooks/use-is-phonetic-onyomi";

const hasData = (data?: number) => data != null && data !== -1;

export const TableCellGrow = ({ children }: { children: ReactNode }) => (
  <TableCell className="min-w-0">{children}</TableCell>
);

/** A row label with an ⓘ popover (General Information, Anchor Word). */
export const LabelCell = ({
  label,
  description,
}: {
  label: ReactNode;
  description: ReactNode;
}) => (
  <TableCellFixed className="w-28 text-[10px] uppercase">
    <GenericPopover
      trigger={
        <span className="cursor-pointer">
          {" "}
          {label}{" "}
          <InfoIcon
            className="inline-block -translate-y-0.5 pl-1 cursor-pointer"
            size={12}
          />{" "}
        </span>
      }
      content={<div className="w-48 px-4 py-3 text-xs">{description}</div>}
    />
  </TableCellFixed>
);

/** One meaning in the Core Ideas / Indonesian Meanings rows. */
const MeaningBadge = ({ meaning }: { meaning: string }) => (
  <Badge variant={"outline"} className="m-1 whitespace-nowrap">
    {meaning}
  </Badge>
);

/**
 * Only mounted while User Preferences → "Show Indonesian kanji meanings" is on, so
 * the file is never fetched otherwise. Nothing shows while loading, on error,
 * or for a kanji without Indonesian meanings.
 */
const IndonesianMeaningsRow = ({ kanji }: { kanji: string }) => {
  const meanings = useIndonesianMeanings(kanji);

  if (meanings == null) return null;

  return (
    <TableRow className="text-left animate-fade-in-fast">
      <LabelCell
        label="Indonesian Meanings"
        description={
          <>
            Meanings of this kanji in Indonesian. <IndonesianMeaningsCredit />
          </>
        }
      />
      <TableCellGrow>
        <div className="flex flex-wrap gap-1.5">
          {meanings.map((meaning) => (
            <MeaningBadge key={meaning} meaning={meaning} />
          ))}
        </div>
      </TableCellGrow>
    </TableRow>
  );
};

/**
 * A row's readings, cut to `visible` and a "+N" that shows
 * `all` of them. Key it by kanji so it closes again on the next kanji.
 */
const CollapsibleReadings = ({
  all,
  visible,
  name,
  renderBadge,
}: {
  all: string[];
  /** The ones shown at first; all of them leaves out "+N". */
  visible: string[];
  /** For the "+N" button's screen-reader name, e.g. "nanori". */
  name: string;
  renderBadge: (reading: string) => ReactNode;
}) => {
  const [showAll, setShowAll] = useState(false);
  const hiddenCount = showAll ? 0 : all.length - visible.length;

  return (
    // Keyed so the full list fades in when "+N" opens it.
    <div
      key={String(showAll)}
      className={cn(
        "flex flex-wrap gap-1.5",
        showAll && "animate-fade-in-fast"
      )}
    >
      {(showAll ? all : visible).map(renderBadge)}
      {hiddenCount > 0 && (
        <ShowAllBadge
          hiddenCount={hiddenCount}
          label={`Show ${hiddenCount} more ${name}`}
          onClick={() => setShowAll(true)}
          className="m-1 py-1 sm:py-2 px-3 text-lg sm:text-xl"
        />
      )}
    </div>
  );
};

/** Nanori shown before "+N": a kanji with at most one more shows them all. */
const COLLAPSED_NANORI = 3;

/**
 * A kanji's nanori, cut to three and "+N" when there are five or more.
 * Plain badges: the solid / dashed (official or not) distinction is only for
 * onyomi and kunyomi.
 */
const NanoriBadges = ({ nanori }: { nanori: string[] }) => (
  <CollapsibleReadings
    all={nanori}
    visible={
      nanori.length > COLLAPSED_NANORI + 1
        ? nanori.slice(0, COLLAPSED_NANORI)
        : nanori
    }
    name="nanori"
    renderBadge={(reading) => (
      <RomajiBadge key={reading} kana={reading} className="text-lg" />
    )}
  />
);

/**
 * A kanji's kunyomi: only the official ones, then "+N" for the rest. A
 * kanji without official kunyomi shows them all.
 */
const KunyomiBadges = ({
  allKun,
  officialKun,
}: {
  allKun: string[];
  officialKun: string[];
}) => {
  const official = allKun.filter((kun) => officialKun.includes(kun));
  return (
    <CollapsibleReadings
      all={allKun}
      visible={official.length > 0 ? official : allKun}
      name="kunyomi"
      renderBadge={(kun) => (
        <KanjiReadingBadge
          key={kun}
          kana={kun}
          official={officialKun.includes(kun)}
          className="text-lg"
        />
      )}
    />
  );
};

export const BareGeneral = ({ kanji }: { kanji: string }) => {
  return (
    <>
      <div className="w-full p-4 text-base text-center">
        No entry for {kanji} right now. Look it up on
        <ExternalTextLink href={jpdbFn(kanji)} text="JPDB" />,{" "}
        <ExternalTextLink href={jitenMoeFn(kanji)} text="Jiten.moe" />, or{" "}
        <ExternalTextLink href={kanshudoFn(kanji)} text="Kanshudo" /> instead.
      </div>
    </>
  );
};

/**
 * `examples` and `glyphs` add an Examples row and a Glyphs row (the kanji's
 * parts) after the readings (both only in the info modal);
 * `showActions={false}` leaves out the Actions row (hear, copy, share…).
 */
export const General = ({
  kanji,
  glyphs,
  examples,
  showActions = true,
}: {
  kanji: string;
  glyphs?: ReactNode;
  examples?: ReactNode;
  showActions?: boolean;
}) => {
  const info = useKanjiInfo(kanji, "general");
  const [showIndonesianMeanings] = useShowIndonesianMeanings();
  const { online } = useNetworkState();
  const isPhonetic = useIsPhoneticOnyomi(kanji);

  if (info.error && !online) {
    return (
      <OfflineCard message={`Go online to see the details of ${kanji}.`} />
    );
  }

  if (info.error) {
    return (
      <>
        <BareGeneral kanji={kanji} />
        <div className="flex justify-center gap-1">
          <KanjiActions key={kanji} kanji={kanji} />
        </div>
      </>
    );
  }

  if (info.data == null) {
    return <BasicLoading />;
  }

  const data = info.data as GeneralKanjiItem;

  const indexBadges: {
    label: string;
    value?: number;
    description: ReactNode;
  }[] = [
    {
      label: "Strokes",
      value: data.strokes,
      description:
        "The total number of pen strokes used to write the kanji correctly.",
    },
    { label: "WK", value: data.wk, description: <OrderDisclaimer /> },
    { label: "KKLC", value: data.kklcIndex, description: <OrderDisclaimer /> },
    { label: "RTK", value: data.rtk, description: <OrderDisclaimer /> },
    {
      label: "TopoKanji",
      value: data.topoTwitterIndex,
      description: (
        <>
          Component-before-compound order, weighted by Twitter frequency. From{" "}
          <ExternalTextLink href={otherOutLinks.topoKanji} text="TopoKanji" />.
        </>
      ),
    },
  ];

  // Both reading rows' ⓘ popovers end with what the borders mean.
  const officialReadingNote = (
    <p>
      <strong>Solid:</strong> official (常用漢字表)
      <br />
      <strong>Dashed:</strong> not official
    </p>
  );

  const readingRows: {
    label: string;
    description: ReactNode;
    items: ReactNode[];
  }[] = [
    {
      label: "Core Ideas",
      description: (
        <>
          Words in english associated with this kanji. e.g., 山 →
          &ldquo;mountain&rdquo;, 水 → &ldquo;water&rdquo;
        </>
      ),
      // FIXME: I don't know why 回 has a meaning "#name?"
      items: data.meanings
        .filter((meaning) => meaning !== "#name?")
        .map((meaning) => <MeaningBadge key={meaning} meaning={meaning} />),
    },
    {
      label: "Kunyomi",
      description: (
        <div className="space-y-2">
          <p>
            Native Japanese readings
            <br />山 → やま
          </p>
          {officialReadingNote}
        </div>
      ),
      items:
        data.allKun.length === 0
          ? []
          : [
              <KunyomiBadges
                key={kanji}
                allKun={data.allKun}
                officialKun={data.officialKun}
              />,
            ],
    },
    {
      label: "Onyomi",
      description: (
        <div className="space-y-2">
          <p>
            Chinese-based readings
            <br />山 → サン (富士山)
          </p>
          <p>
            <strong>Lime:</strong> from the sound part
            <br />語 → ゴ (from 五)
          </p>
          {officialReadingNote}
        </div>
      ),
      items: data.allOn.map((on) => (
        <KanjiReadingBadge
          key={on}
          kana={on}
          official={data.officialOn.includes(on)}
          phonetic={isPhonetic(on)}
          className="text-lg"
        />
      )),
    },
  ];
  // Absent when kanji_nanori.json could not be loaded: leave the row out.
  if (data.nanori != null) {
    readingRows.push({
      label: "Extra Nanori",
      description: (
        <div className="space-y-2">
          <p>
            Readings used in names, beyond the kunyomi and onyomi above
            <br />美 → よしみ
          </p>
          <p>Most used in names first.</p>
          <p>
            From{" "}
            <ExternalTextLink href={otherOutLinks.kanjidic2} text="KANJIDIC2" />{" "}
            and{" "}
            <ExternalTextLink href={otherOutLinks.jmnedict} text="JMnedict" />{" "}
            by the EDRDG and{" "}
            <ExternalTextLink
              href={otherOutLinks.jmdictFurigana}
              text="JmdictFurigana"
            />{" "}
            under{" "}
            <ExternalTextLink
              href={otherOutLinks.edrdgLicence}
              text="CC BY-SA 4.0"
            />
          </p>
        </div>
      ),
      // Keyed by kanji so "+N" closes again on the next kanji.
      items:
        data.nanori.length === 0
          ? []
          : [<NanoriBadges key={kanji} nanori={data.nanori} />],
    });
  }
  if (examples != null) {
    readingRows.push({
      label: "Examples",
      description: "Words that use this kanji, its anchor words first.",
      items: [<div key="examples">{examples}</div>],
    });
  }
  if (glyphs != null) {
    readingRows.push({
      label: "Glyphs",
      description:
        "The parts this kanji is made of, in writing order. ×2 means it has that part twice; kana under a keyword is the reading that part hints at.",
      items: [<div key="glyphs">{glyphs}</div>],
    });
  }
  if (showActions) {
    readingRows.push({
      label: "Actions",
      description: "Hear, share, or search by this kanji",
      items: [<KanjiActions key={kanji} kanji={kanji} />],
    });
  }

  return (
    <>
      <div className="mt-6 text-left">
        <JLPTBadge jlpt={data.jlpt} />
        {hasData(data.jouyouGrade) && (
          <JouyouGradeBadge jouyouGrade={data.jouyouGrade!} />
        )}
        {indexBadges.map(({ label, value, description }) =>
          hasData(value) ? (
            <PrimaryBadgeWithPopover
              key={label}
              label={label}
              value={value!}
              description={description}
            />
          ) : null
        )}
      </div>
      <DottedSeparator className="my-4 border-b-2" />
      <Table className="table-fixed">
        <TableBody>
          {showIndonesianMeanings && <IndonesianMeaningsRow kanji={kanji} />}
          {readingRows.map(({ label, description, items }) => (
            <TableRow key={label} className="text-left">
              <LabelCell label={label} description={description} />
              <TableCellGrow>
                {items.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">{items}</div>
                ) : (
                  <div> - </div>
                )}
              </TableCellGrow>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};
