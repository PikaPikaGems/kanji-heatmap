import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import {
  cnSimilarKanjiTile,
  SimilarKanjiTileContent,
} from "@/components/sections/KanjiDetails/SimilarKanjiTile";
import { similarKanjiSourceLinks } from "@/lib/external-links";

/** A look-alike with its keyword underneath; nothing to tap. */
const SimilarKanjiTile = ({ kanji }: { kanji: string }) => (
  <div className={cnSimilarKanjiTile}>
    <SimilarKanjiTileContent kanji={kanji} />
  </div>
);

/**
 * The game info modal's Visually Similar Kanji: the drawer's look-alikes,
 * each shown with its keyword instead of opening a popover with a link, so
 * a player can compare them without leaving the round.
 */
export const SimilarKanjiTiles = ({ similars }: { similars: string[] }) => (
  <>
    <div className="flex flex-wrap py-2 gap-x-2 gap-y-5 max-w-[25rem] animate-fade-in">
      {similars.map((kanji) => (
        <SimilarKanjiTile key={kanji} kanji={kanji} />
      ))}
    </div>
    <PrimaryDataSources links={similarKanjiSourceLinks} />
  </>
);
