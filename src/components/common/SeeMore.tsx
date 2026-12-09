import { useState } from "react";

export const SeeMore = ({
  definition,
  maxLen = 200,
}: {
  definition: string;
  maxLen?: number;
}) => {
  const [showMore, setShowMore] = useState(false);
  // Hiding fewer characters than the "See more" label itself saves no room, so show everything.
  const canSeeAll = definition.length <= maxLen + "See more".length;

  return (
    <div className="px-3 py-2 text-xs text-center">
      {canSeeAll || showMore ? (
        <>{definition}</>
      ) : (
        <>{definition.slice(0, maxLen)}... </>
      )}
      <br />
      {!canSeeAll && (
        <button
          className="px-1 py-1 mx-1 font-bold underline rounded-lg hover:bg-neon-accent hover:text-black"
          onClick={() => {
            setShowMore((prev) => !prev);
          }}
        >
          {showMore ? <>See less</> : <>See more</>}
        </button>
      )}
    </div>
  );
};
