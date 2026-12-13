/** A kanji dialog's title: the kanji, then its keyword. */
export const KanjiKeywordTitle = ({
  kanji,
  keyword,
}: {
  kanji: string;
  keyword: string;
}) => (
  <span className="flex items-baseline gap-3">
    <span className="text-3xl kanji-font" lang="ja">
      {kanji}
    </span>
    <span className="text-base font-bold">{keyword}</span>
  </span>
);
