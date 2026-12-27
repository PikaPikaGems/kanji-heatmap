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
          "text-5xl leading-none kanji-font",
          boxed &&
            "flex items-center justify-center transition-colors border-2 border-dotted size-[4.5rem] rounded-2xl group-hover:border-solid group-hover:border-neon-accent group-data-[state=open]:border-solid group-data-[state=open]:border-neon-accent"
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

/**
 * A kanji with its keyword underneath and no box, badge or hover: nothing to
 * tap. For games, where a kanji must not lead out of the round.
 */
export const KanjiKeywordTile = ({ kanji }: { kanji: string }) => (
  <div className={cnKanjiKeywordTile}>
    <KanjiKeywordTileContent kanji={kanji} />
  </div>
);
