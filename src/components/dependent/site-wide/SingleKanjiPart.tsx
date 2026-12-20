import { GenericPopover } from "@/components/common/GenericPopover";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import {
  ComponentPopoverContent,
  RadicalPopoverContent,
} from "../routing/global-links";
import {
  useGetKanjiInfoFn,
  useRadicals,
} from "@/kanji-worker/kanji-worker-hooks";
import { isKnownRadical } from "@/lib/radicals";
import { useComponentSearchEntry } from "@/components/sections/KanjiDetails/use-component-search-entry";
import { PartGlyph } from "@/components/common/PartGlyph";
import { CopiesBadge } from "@/components/common/CopiesBadge";

export const SoundHint = ({
  kanji,
  phonetics,
}: {
  kanji: string;
  phonetics: string[];
}) => {
  return (
    <div className="px-2 py-1.5 mx-auto mb-2 text-left border max-w-64 rounded-xl border-lime-500/40 bg-lime-500/5">
      <p className="font-normal leading-snug text-center whitespace-normal text-muted-foreground">
        Sound hint for kanji with <span className="kanji-font">{kanji}</span>:
      </p>
      <div className="flex flex-wrap justify-center">
        {phonetics.map((phonetic) => (
          <RomajiBadge
            key={phonetic}
            kana={phonetic}
            className="m-0.5 px-2 py-0.5 sm:py-0.5 text-base sm:text-base"
          />
        ))}
      </div>
    </div>
  );
};

export const SingleKanjiPart = ({
  kanji,
  keyword,
  note,
  phonetics = [],
  isKanji,
  copies = 1,
}: {
  kanji: string;
  keyword?: string;
  /** What a * part is (戈*): shown under its keyword. */
  note?: string;
  phonetics?: string[];
  isKanji: boolean;
  /** How many times the kanji has the part: 2+ shows a ×N badge (林: 木). */
  copies?: number;
}) => {
  const radicals = useRadicals();
  const getKanjiInfo = useGetKanjiInfoFn();
  const componentEntry = useComponentSearchEntry(kanji);
  const componentKeyword = keyword ?? getKanjiInfo?.(kanji)?.keyword;
  // A part opens when there is something to show: a radical, a component
  // search, or just its name (𧘇*, メ). A phonetic component always opens,
  // for its sound hint.
  const canOpenPopover =
    isKnownRadical(kanji, radicals) ||
    componentEntry != null ||
    componentKeyword != null;

  const content = (
    <div className="p-2 text-xs font-bold">
      {/* The reading is the family's, not necessarily this kanji's: 門
              is もん, but kanji with 門 (間 簡 閑) are read かん. */}
      {phonetics.length > 0 && (
        <SoundHint kanji={kanji} phonetics={phonetics} />
      )}

      {/* A radical opens the radical popover even when it is also a
              kanji (夕); the popover links to the kanji. */}
      {isKnownRadical(kanji, radicals) ? (
        <RadicalPopoverContent radical={kanji} />
      ) : (
        <ComponentPopoverContent
          component={kanji}
          keyword={componentKeyword}
          note={note}
          isKanji={isKanji}
          searchable={componentEntry != null}
        />
      )}
    </div>
  );

  const glyph = (
    <>
      <PartGlyph part={kanji} />
      <CopiesBadge copies={copies} className="-top-2.5 -right-1.5" />
    </>
  );

  const triggerClassName = `relative flex flex-col my-1 kanji-font text-3xl border-2 rounded-2xl p-2 ${canOpenPopover ? "hover:border-solid hover:border-neon-accent" : "cursor-default"} ${phonetics.length > 0 ? " border-lime-500" : "border-dotted"}`;

  if (!canOpenPopover) {
    if (phonetics.length > 0) {
      return (
        <GenericPopover
          modal
          trigger={
            <button type="button" className={triggerClassName}>
              {glyph}
            </button>
          }
          content={
            <div className="m-2">
              <SoundHint kanji={kanji} phonetics={phonetics} />
            </div>
          }
        />
      );
    }
    return <div className={triggerClassName}>{glyph}</div>;
  }

  return (
    <GenericPopover
      modal
      trigger={
        <button type="button" className={triggerClassName}>
          {glyph}
        </button>
      }
      content={content}
    />
  );
};
