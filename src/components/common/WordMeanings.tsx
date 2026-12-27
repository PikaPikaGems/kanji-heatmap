/** "1. to teach; to instruct 2. to tell" → ["to teach; to instruct", "to tell"]. */
const splitMeanings = (gloss: string) =>
  gloss
    .split(/\s*\d+\.\s+/)
    .map((meaning) => meaning.trim())
    .filter(Boolean);

/** A word's gloss: a numbered list, or a plain line when it has one meaning. */
export const WordMeanings = ({ gloss }: { gloss: string }) => {
  const meanings = splitMeanings(gloss);
  if (meanings.length <= 1) {
    return (
      <p className="text-xs font-bold text-pretty">{meanings[0] ?? gloss}</p>
    );
  }
  return (
    <ol className="flex flex-col gap-1 pl-4 text-xs font-bold list-decimal marker:text-muted-foreground">
      {meanings.map((meaning) => (
        <li key={meaning} className="pl-0.5 text-pretty">
          {meaning}
        </li>
      ))}
    </ol>
  );
};
