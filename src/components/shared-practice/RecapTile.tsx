import { GlobalKanjiLink } from "@/components/dependent/routing";
import { RECAP_BORDER, type RecapResult } from "./rating-border";

/**
 * Compact recap tile (dotted border) for the games' end screens and the
 * dashboard's top lists. After a round the border's color shows how the kanji
 * went.
 */
export const RecapTile = ({
  kanji,
  keyword,
  result,
  highlighted = false,
}: {
  kanji: string;
  keyword: string;
  /** How the kanji went in the round; omit outside of one. */
  result?: RecapResult;
  /** Without a result: a border in the text color, to stand out. */
  highlighted?: boolean;
}) => {
  return (
    <div
      className={
        result
          ? `relative rounded-xl border-2 border-dotted ${RECAP_BORDER[result]}`
          : `relative rounded-xl border border-dotted ${
              highlighted ? "border-foreground" : " "
            }`
      }
      title={result}
    >
      <GlobalKanjiLink kanji={kanji} keyword={keyword} fontSize="text-4xl" />
    </div>
  );
};
