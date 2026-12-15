/**
 * A part as text. A part we name ourselves ends in * (戈*, 𧘇*): the * is
 * drawn small, at the top of the line beside the character, so it never
 * wraps under it and never makes the line taller.
 */
export const PartGlyph = ({ part }: { part: string }) => {
  if (!part.endsWith("*") || part.length < 2) return <>{part}</>;
  return (
    <span className="whitespace-nowrap">
      {part.slice(0, -1)}
      <span className="align-top text-[0.5em]">*</span>
    </span>
  );
};
