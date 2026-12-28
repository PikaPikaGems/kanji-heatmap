import type { ShowKanji } from "@/components/dependent/routing/popover-actions-context";
import { useResolvedComponent } from "@/components/sections/KanjiDetails/use-resolved-component";
import { cn } from "@/lib/utils";

/**
 * The column a kanji and its keyword stack in. It grows to fit a keyword's
 * longest word ("congratulations"), so neighbours never overlap.
 */
export const cnKanjiKeywordTile =
  "flex flex-col items-center gap-1.5 w-min min-w-[4.5rem]";

/**
 * A kanji with its keyword underneath, the inside of a tile. `boxed` draws the drawer's dotted box around the kanji,
 * which turns solid neon when its button (a `group`) is hovered.
 */
export const KanjiKeywordTileContent = ({
  kanji,
  boxed = false,
}: {
  kanji: string;
  boxed?: boolean;
}) => {
  const keyword = useResolvedComponent(kanji)?.keyword;
  return (
    <>
      <span
        lang="ja"
        className={cn(
          "flex items-center justify-center text-5xl leading-none size-[4.5rem] kanji-font",
          boxed &&
            "transition-colors border-2 border-dotted rounded-2xl group-hover:border-solid group-hover:border-neon-accent group-data-[state=open]:border-solid group-data-[state=open]:border-neon-accent"
        )}
      >
        {kanji}
      </span>
      <span className="text-[10px] leading-tight tracking-wide text-center uppercase text-muted-foreground">
        {keyword && keyword !== "..." ? keyword : " "}
      </span>
    </>
  );
};

/** In a game: a boxed tile that opens the kanji's info modal. */
export const KanjiInfoTile = ({
  kanji,
  keyword,
  onShowKanji,
}: {
  kanji: string;
  keyword: string;
  onShowKanji: ShowKanji;
}) => (
  <button
    type="button"
    className={cn(cnKanjiKeywordTile, "group")}
    aria-label={`More about ${kanji}: ${keyword}`}
    onClick={() => onShowKanji(kanji, keyword)}
  >
    <KanjiKeywordTileContent kanji={kanji} boxed />
  </button>
);

/**
 * A kanji with its keyword underneath and no box, badge or hover: nothing to
 * tap. For a kanji the app has no information on, next to `KanjiInfoTile`s.
 */
export const KanjiKeywordTile = ({ kanji }: { kanji: string }) => (
  <div className={cnKanjiKeywordTile}>
    <KanjiKeywordTileContent kanji={kanji} />
  </div>
);
