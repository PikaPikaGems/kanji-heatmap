import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import {
  KanjiInfoTile,
  KanjiKeywordTile,
} from "@/components/common/KanjiKeywordTile";
import { useShowKanji } from "@/components/dependent/routing/popover-actions-context";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import { similarKanjiSourceLinks } from "@/lib/external-links";

/**
 * The game info modal's Visually Similar Kanji: the drawer's look-alikes,
 * each with its keyword. A tap swaps the modal to that kanji, so a player
 * stays in the round; one the app has no information on can't be tapped.
 */
export const SimilarKanjiTiles = ({ similars }: { similars: string[] }) => {
  const getInfo = useGetKanjiInfoFn();
  const showKanji = useShowKanji();
  return (
    <>
      <div className="flex flex-wrap py-2 gap-x-2 gap-y-5 max-w-[25rem] animate-fade-in">
        {similars.map((kanji) => {
          const info = getInfo?.(kanji);
          if (!info || !showKanji) {
            return <KanjiKeywordTile key={kanji} kanji={kanji} />;
          }
          return (
            <KanjiInfoTile
              key={kanji}
              kanji={kanji}
              keyword={info.keyword}
              onShowKanji={showKanji}
            />
          );
        })}
      </div>
      <PrimaryDataSources links={similarKanjiSourceLinks} />
    </>
  );
};
