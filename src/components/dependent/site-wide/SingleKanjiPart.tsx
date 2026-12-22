import { GenericPopover } from "@/components/common/GenericPopover";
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
import { SoundHint } from "./SoundHint";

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
      {/* A radical opens the radical popover even when it is also a
              kanji (夕); the popover links to the kanji. */}
      {isKnownRadical(kanji, radicals) ? (
        <RadicalPopoverContent
          radical={kanji}
          showSounds={phonetics.length === 0}
        />
      ) : (
        <ComponentPopoverContent
          component={kanji}
          keyword={componentKeyword}
          note={note}
          isKanji={isKanji}
          searchable={componentEntry != null}
        />
      )}
      {phonetics.length > 0 && (
        <SoundHint part={kanji} sounds={phonetics} className="mt-3" />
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
              <SoundHint part={kanji} sounds={phonetics} />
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
