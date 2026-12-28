/**
 * A part's character without the stars of a part we name ourselves (戈* is
 * 戈, 𧘇** is 𧘇), e.g. to copy it. A part that is only a star stays as it is.
 */
export const partCharacter = (part: string): string =>
  part.replace(/\*+$/, "") || part;
