/** "My 承 Memory Notes", the title of the full-screen editor and the modal. */
export const StudyNotesTitle = ({ kanji }: { kanji: string }) => (
  <>
    <span>My</span>
    <span className="text-2xl leading-none kanji-font">{kanji}</span>
    <span>Memory Notes</span>
  </>
);
