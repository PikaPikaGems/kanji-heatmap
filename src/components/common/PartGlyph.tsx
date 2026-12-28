import { partCharacter } from "@/lib/kanji/part-character";

/**
 * A part as text. A part we name ourselves ends in * or ** (戈*, 𧘇**): the
 * stars are drawn small, at the top of the line beside the character, so
 * they never wrap under it and never make the line taller.
 */
export const PartGlyph = ({ part }: { part: string }) => {
  const base = partCharacter(part);
  if (base === part) return <>{part}</>;
  return (
    <span className="whitespace-nowrap">
      {base}
      <span className="align-top text-[0.5em]">{part.slice(base.length)}</span>
    </span>
  );
};
