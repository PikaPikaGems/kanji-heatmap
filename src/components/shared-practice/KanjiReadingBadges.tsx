import { useState } from "react";
import { badgeVariants } from "@/components/ui/badge-utils";
import { KanjiReadingBadge } from "@/components/dependent/kana/KanjiReadingBadge";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { GeneralKanjiItem } from "@/lib/kanji/kanji-info-types";
import { useIsPhoneticOnyomi } from "@/hooks/use-is-phonetic-onyomi";
import { cn } from "@/lib/utils";

/** Readings shown before "· · ·"; three or fewer are all shown. */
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

/**
 * Two readings and a "· · ·" badge that shows the rest (all of them when
 * there are three or fewer): onyomi first, then kunyomi, without rendaku
 * repeats. Each is a KanjiReadingBadge: dashed when the jōyō table doesn't
 * list it, lime when the phonetic component gives it.
 */
export const KanjiReadingBadges = ({ kanji }: { kanji: string }) => {
  const general = useKanjiInfo(kanji, "general")
    .data as GeneralKanjiItem | null;
  const isPhonetic = useIsPhoneticOnyomi(kanji);

  const [showAll, setShowAll] = useState(false);

  if (general == null) return null;

  const allOnyomi = withoutRendaku(general.allOn);
  const allKunyomi = withoutRendaku(general.allKun);
  // "· · ·" only saves a badge when it hides at least two readings.
  const hasMore = allOnyomi.length + allKunyomi.length > COLLAPSED_READINGS + 1;
  const collapsed = hasMore && !showAll;
  const onyomi = collapsed ? allOnyomi.slice(0, COLLAPSED_READINGS) : allOnyomi;
  const kunyomi = collapsed
    ? allKunyomi.slice(0, COLLAPSED_READINGS - onyomi.length)
    : allKunyomi;

  if (onyomi.length === 0 && kunyomi.length === 0) return null;

  return (
    // Keyed so the full list fades in when "· · ·" opens it.
    <div
      key={String(showAll)}
      className={cn(
        "flex flex-wrap justify-center",
        showAll && "animate-fade-in-fast"
      )}
    >
      {onyomi.map((on) => (
        <KanjiReadingBadge
          key={on}
          kana={on}
          official={general.officialOn.includes(on)}
          phonetic={isPhonetic(on)}
          className="m-0.5 px-2 py-0.5 sm:py-0.5 text-base sm:text-base"
        />
      ))}
      {kunyomi.map((kun) => (
        <KanjiReadingBadge
          key={kun}
          kana={kun}
          official={general.officialKun.includes(kun)}
          className="m-0.5 px-2 py-0.5 sm:py-0.5 text-base sm:text-base"
        />
      ))}
      {collapsed && (
        <button
          type="button"
          className={cn(
            badgeVariants({ variant: "outline" }),
            "m-0.5 px-2 py-0.5 text-base cursor-pointer whitespace-nowrap hover:bg-neon-accent hover:text-black"
          )}
          aria-label="Show all readings"
          onClick={() => setShowAll(true)}
        >
          · · ·
        </button>
      )}
    </div>
  );
};
