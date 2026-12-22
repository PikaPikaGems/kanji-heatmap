import { SingleKanjiPart } from "@/components/dependent/site-wide/SingleKanjiPart";
import {
  useIsKanjiWorkerReady,
  useKanjiInfo,
} from "@/kanji-worker/kanji-worker-hooks";
import { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";
import { groupCopies } from "@/lib/kanji/kanji-breakdown";

/**
 * KH parts: our own parts breakdown, in order, with the sound part marked and
 * a repeated part shown once with its count.
 */
export const KanjiPartsBreakdown = ({
  kanji,
  showNotAvailable = true,
}: {
  kanji: string;
  showNotAvailable?: boolean;
}) => {
  const data = useKanjiInfo(kanji, "hover-card");
  const ready = useIsKanjiWorkerReady();

  if (!ready || data.status === "loading") {
    return <span className="text-[10px] uppercase">...</span>;
  }

  if (data.error || data.data == null) {
    if (!showNotAvailable) {
      return <></>;
    }

    return <span className="text-[10px] uppercase">Not available</span>;
  }

  const info = data.data as HoverItemReturnData;
  const phonetic = info.phonetic;

  // A part the kanji has more than once shows once, with its count (林: 木
  // ×2).
  const parts = groupCopies(info.parts.filter((item) => item.part !== kanji));
  // The sound part keeps its place among the parts (期: 其 月); it is added
  // last only when it isn't one of them (喩: 兪).
  const phoneticIsPart = parts.some((item) => item.part === phonetic?.phonetic);

  const hasParts = parts.length > 0 || phonetic;

  if (!hasParts) {
    if (!showNotAvailable) {
      return <></>;
    }

    return <span className="text-[10px] uppercase">Not available</span>;
  }

  return (
    <>
      {hasParts && (
        // Room above for a part's ×N badge, clear of the word cards. Keyed by
        // kanji: opening another kanji from a part's popover closes it, even
        // when both kanji have that part (注 → 住: 主).
        <div key={kanji} className="flex flex-wrap justify-center gap-2 mt-3">
          {parts.map((item) => {
            if (item.part === phonetic?.phonetic) {
              return (
                <SingleKanjiPart
                  key={item.part}
                  kanji={phonetic.phonetic}
                  keyword={phonetic.keyword}
                  phonetics={phonetic.sound}
                  isKanji={phonetic.isKanji}
                  copies={item.copies}
                />
              );
            }
            return (
              <SingleKanjiPart
                key={item.part}
                kanji={item.part}
                keyword={item.keyword}
                note={item.note}
                isKanji={item.isKanji}
                copies={item.copies}
              />
            );
          })}
          {phonetic && !phoneticIsPart && (
            <SingleKanjiPart
              kanji={phonetic.phonetic}
              keyword={phonetic.keyword}
              phonetics={phonetic.sound}
              isKanji={phonetic.isKanji}
            />
          )}
        </div>
      )}
    </>
  );
};
