import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import { KanjiKeywordTile } from "@/components/common/KanjiKeywordTile";
import { similarKanjiSourceLinks } from "@/lib/external-links";

/**
 * The game info modal's Visually Similar Kanji: the drawer's look-alikes,
 * each shown with its keyword instead of opening a popover with a link, so
 * a player can compare them without leaving the round.
 */
export const SimilarKanjiTiles = ({ similars }: { similars: string[] }) => (
  <>
    <div className="flex flex-wrap py-2 gap-x-2 gap-y-5 max-w-[25rem] animate-fade-in">
      {similars.map((kanji) => (
        <KanjiKeywordTile key={kanji} kanji={kanji} />
      ))}
    </div>
    <PrimaryDataSources links={similarKanjiSourceLinks} />
  </>
);
