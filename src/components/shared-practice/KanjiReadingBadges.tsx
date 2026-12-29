import { useState } from "react";
import { ShowAllBadge } from "@/components/common/ShowAllBadge";
import { KanjiReadingBadge } from "@/components/dependent/kana/KanjiReadingBadge";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { GeneralKanjiItem } from "@/lib/kanji/kanji-info-types";
import { useIsPhoneticOnyomi } from "@/hooks/use-is-phonetic-onyomi";
import { cn } from "@/lib/utils";

/** Readings shown before "+N"; three or fewer are all shown. */
const COLLAPSED_READINGS = 2;

/**
 * シャ for ジャ, ひ for -び: the reading without (han)dakuten or the
 * okurigana and affix marks.
 */
const unvoiced = (reading: string) =>
  reading
    .replace(/[-.。]/g, "")
    .normalize("NFD")
    .replace(/[\u3099\u309A]/g, "")
    .normalize("NFC");

/** Drops rendaku forms (ジャ after シャ, -び after ひ) that repeat an earlier reading. */
const withoutRendaku = (readings: string[]) =>
  readings.filter(
    (r, i) => readings.findIndex((o) => unvoiced(o) === unvoiced(r)) === i
  );

type Reading = {
  kana: string;
  official: boolean;
  phonetic: boolean;
};

/**
 * Two readings and a "+N" badge that shows the rest (all of them when
 * there are three or fewer): official ones first, each group onyomi then
 * kunyomi, without rendaku repeats. Each is a KanjiReadingBadge: dashed when
 * the jōyō table doesn't list it, lime when the phonetic component gives it.
 */
export const KanjiReadingBadges = ({ kanji }: { kanji: string }) => {
  const general = useKanjiInfo(kanji, "general")
    .data as GeneralKanjiItem | null;
  const isPhonetic = useIsPhoneticOnyomi(kanji);

  const [showAll, setShowAll] = useState(false);

  if (general == null) return null;

  const readings: Reading[] = [
    ...withoutRendaku(general.allOn).map((on) => ({
      kana: on,
      official: general.officialOn.includes(on),
      phonetic: isPhonetic(on),
    })),
    ...withoutRendaku(general.allKun).map((kun) => ({
      kana: kun,
      official: general.officialKun.includes(kun),
      phonetic: false,
    })),
  ];
  if (readings.length === 0) return null;

  const officialFirst = [
    ...readings.filter((reading) => reading.official),
    ...readings.filter((reading) => !reading.official),
  ];
  // "+N" only saves a badge when it hides at least two readings.
  const collapsed = readings.length > COLLAPSED_READINGS + 1 && !showAll;
  const visible = collapsed
    ? officialFirst.slice(0, COLLAPSED_READINGS)
    : officialFirst;
  const hiddenCount = readings.length - visible.length;

  return (
    // Keyed so the full list fades in when "+N" opens it.
    <div
      key={String(showAll)}
      className={cn(
        "flex flex-wrap justify-center",
        showAll && "animate-fade-in-fast"
      )}
    >
      {visible.map(({ kana, official, phonetic }) => (
        <KanjiReadingBadge
          key={kana}
          kana={kana}
          official={official}
          phonetic={phonetic}
          className="m-0.5 px-2 py-0.5 sm:py-0.5 text-base sm:text-base"
        />
      ))}
      {collapsed && (
        <ShowAllBadge
          hiddenCount={hiddenCount}
          label={`Show ${hiddenCount} more readings`}
          onClick={() => setShowAll(true)}
          className="m-0.5 px-2 py-0.5 text-base"
        />
      )}
    </div>
  );
};
