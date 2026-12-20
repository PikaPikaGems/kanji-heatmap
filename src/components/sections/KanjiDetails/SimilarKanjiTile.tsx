import { useResolvedComponent } from "./use-resolved-component";
import { cn } from "@/lib/utils";

/** The column a look-alike's kanji and keyword stack in. */
export const cnSimilarKanjiTile =
  "flex flex-col items-center gap-1.5 w-[4.5rem]";

/**
 * A look-alike's kanji with its keyword underneath, the inside of a Visually
 * Similar Kanji tile. `boxed` draws the drawer's dotted box around the kanji,
 * which turns solid neon when its button (a `group`) is hovered.
 */
export const SimilarKanjiTileContent = ({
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
