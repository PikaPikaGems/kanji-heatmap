import type { ReactNode } from "react";
import { PartGlyph } from "@/components/common/PartGlyph";
import { CopyableGlyph } from "@/components/common/CopyableGlyph";
import { cnTextLink } from "@/lib/generic-cn";
import { Badge } from "@/components/ui/badge";
import { DottedSeparator } from "@/components/ui/dotted-separator";
import { GenericPopover } from "@/components/common/GenericPopover";
import { BookOpen, InfoIcon } from "@/components/icons";
import {
  GlyphSearchIcon,
  ScottPartSearchIcon,
  RadicalSearchIcon,
} from "@/components/common/SearchTypeIcon";
import { useKanjiFromUrl, useUrlLocation } from "@/hooks/routing-hooks";
import {
  useRadicalPopoverText,
  useRadicals,
  useRadicalSearchCount,
} from "@/kanji-worker/kanji-worker-hooks";
import { Link } from "./router-adapter";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { RadicalDetailsDialogContent } from "@/components/dependent/site-wide/RadicalDetailsDialog";
import { useRadicalSummary } from "@/components/dependent/site-wide/use-radical-summary";
import { resolveRadicalForSearch } from "@/lib/radicals";
import { useSavedGlyphSettings } from "@/hooks/use-glyph-settings";
import { countMatches, type GlyphDrawerEntry } from "@/lib/glyph-search";
import {
  glyphSearchHref,
  radicalSearchHref,
  scottPartSearchHref,
} from "@/lib/search-hrefs";
import { usePartSearches } from "@/components/sections/KanjiDetails/use-part-searches";
import { usePopoverActions } from "./popover-actions-context";

export const ComponentLink = ({
  component,
  keyword,
  title,
  type,
  isClickable = true,
}: {
  component: string;
  keyword: string;
  title?: string;
  type: "kanji" | "radical" | "unknown";
  isClickable?: boolean;
}) => {
  const isSearchable = usePartSearches(component).any;
  const link = !isClickable ? (
    <FakeComponentLink radical={component} keyword={keyword} />
  ) : type === "kanji" ? (
    isSearchable ? (
      <GlobalComponentLink component={component} keyword={keyword} isKanji />
    ) : (
      <FakeComponentLink radical={component} keyword={keyword} />
    )
  ) : type === "radical" ? (
    <GlobalRadicalLink radical={component} keyword={keyword} />
  ) : isSearchable ? (
    <GlobalComponentLink component={component} keyword={keyword} />
  ) : (
    <FakeComponentLink radical={component} keyword={keyword} />
  );

  return (
    <div className="flex flex-col text-center w-fit ">
      {link}
      {title && (
        <div className="text-[10px] uppercase opacity-70 whitespace-nowrap">
          {title}
        </div>
      )}
    </div>
  );
};

type FontSize =
  | "text-xl"
  | "text-2xl"
  | "text-3xl"
  | "text-4xl"
  | "text-5xl"
  | "text-6xl"
  | "text-7xl"
  | "text-8xl"
  | "text-9xl"
  | "text-10xl";

const cnJPCard = "flex flex-col gap-1 m-1 p-1 text-xl rounded-md";
const cnJPCardLink = `${cnJPCard} hover:bg-foreground/5`;

const JPCardInner = ({
  label,
  character,
  fontSize = "text-3xl",
  badgeClassName,
  badgeVariant,
}: {
  label: string;
  character: string;
  fontSize?: FontSize;
  badgeClassName?: string;
  badgeVariant?: React.ComponentProps<typeof Badge>["variant"];
}) => (
  <>
    <Badge
      className={`justify-center text-center whitespace-nowrap ${badgeClassName ?? ""}`}
      variant={badgeVariant}
    >
      {label === "Unknown" ? "..." : label}
    </Badge>
    <div className={`kanji-font whitespace-nowrap ${fontSize}`}>
      {character}
    </div>
  </>
);

export const GlobalHomeLink = () => {
  return (
    <Link to={"/"} className={cnTextLink}>
      home.
    </Link>
  );
};

const RadicalJpCard = ({
  radical,
  keyword,
  fontSize,
  isKanji = false,
}: {
  radical: string;
  keyword: string;
  fontSize?: FontSize;
  isKanji?: boolean;
}) => (
  <JPCardInner
    label={keyword}
    character={radical}
    fontSize={fontSize}
    badgeClassName={`border border-foreground/10 ${isKanji ? "border-solid" : "border-dashed"}`}
    badgeVariant="secondary"
  />
);

const popoverActionCn =
  "inline-flex items-center gap-1.5 py-1 text-xs font-bold text-left w-fit hover:text-neon-accent";

const PopoverActionText = ({ children }: { children: ReactNode }) => (
  <span className="underline decoration-dotted underline-offset-4">
    {children}
  </span>
);

/** How many kanji a search link finds, once known: " (15)". */
const SearchCount = ({ count }: { count: number | null }) =>
  count != null && ` (${count})`;

/** One link at the bottom of the radical popover: icon, then underlined text. */
const PopoverAction = ({
  to,
  icon,
  children,
}: {
  to: string;
  icon: ReactNode;
  children: ReactNode;
}) => (
  <Link to={to} className={popoverActionCn}>
    {icon}
    <PopoverActionText>{children}</PopoverActionText>
  </Link>
);

export const RadicalSearchAction = ({ radical }: { radical: string }) => {
  const radicals = useRadicals();
  const searchText = resolveRadicalForSearch(radical, radicals);
  const count = useRadicalSearchCount(searchText);
  return (
    <PopoverAction
      to={radicalSearchHref(searchText)}
      icon={<RadicalSearchIcon size={14} />}
    >
      Search kanji by radical {searchText}
      <SearchCount count={count} />
    </PopoverAction>
  );
};

const GlyphSearchAction = ({
  glyph,
  counts,
}: {
  glyph: string;
  counts: Pick<GlyphDrawerEntry, "counts" | "countsWithOriginal">;
}) => {
  const [settings] = useSavedGlyphSettings();
  return (
    <PopoverAction
      to={glyphSearchHref(glyph, settings)}
      icon={<GlyphSearchIcon size={14} />}
    >
      Search kanji by glyph ♥️ <PartGlyph part={glyph} />
      <SearchCount count={countMatches(counts, settings)} />
    </PopoverAction>
  );
};

const ScottPartSearchAction = ({
  part,
  count,
}: {
  part: string;
  count: number;
}) => (
  <PopoverAction
    to={scottPartSearchHref(part)}
    icon={<ScottPartSearchIcon size={14} />}
  >
    Search kanji by part (Scott) <PartGlyph part={part} />
    <SearchCount count={count} />
  </PopoverAction>
);

/** A link to each search by parts that can find `part`: ours, then Scott's. */
export const PartSearchActions = ({ part }: { part: string }) => {
  const { glyphCounts, scottCount } = usePartSearches(part);
  return (
    <>
      {glyphCounts != null && (
        <GlyphSearchAction glyph={part} counts={glyphCounts} />
      )}
      {scottCount != null && (
        <ScottPartSearchAction part={part} count={scottCount} />
      )}
    </>
  );
};

/** Opens the kanji page of a radical that is also a kanji (夕). */
const OpenKanjiAction = ({
  kanji,
  keyword,
}: {
  kanji: string;
  keyword: string;
}) => {
  const pathname = useUrlLocation();
  const urlState = useKanjiFromUrl(kanji);
  return (
    <PopoverAction to={`${pathname}?${urlState}`} icon={<BookOpen size={14} />}>
      Open kanji {kanji} ({keyword})
    </PopoverAction>
  );
};

/**
 * The big character at the top left of a part or radical popover; a click
 * (or tap) copies it, without the stars of a part we name ourselves (戈*
 * copies 戈, 𧘇** copies 𧘇). Wider than square for a part with stars, so
 * they fit beside it.
 */
const PopoverGlyphBox = ({ glyph }: { glyph: string }) => (
  <CopyableGlyph
    text={glyph.length > 1 ? glyph.replace(/\*+$/, "") : glyph}
    className="flex items-center justify-center p-2 text-4xl leading-none h-14 min-w-14 shrink-0 rounded-xl bg-foreground/5 kanji-font"
  >
    <PartGlyph part={glyph} />
  </CopyableGlyph>
);

export const ComponentPopoverContent = ({
  component,
  keyword,
  note,
  isKanji,
}: {
  component: string;
  keyword?: string;
  /** What a * part is and how it differs from the character shown (戈*). */
  note?: string;
  isKanji: boolean;
}) => {
  const pathname = useUrlLocation();
  const urlState = useKanjiFromUrl(component);
  const isSearchable = usePartSearches(component).any;
  const showActions = usePopoverActions() && (isSearchable || isKanji);

  return (
    <div className="max-w-xs p-1" data-vaul-no-drag>
      <div className="flex gap-3 px-1">
        <PopoverGlyphBox glyph={component} />
        {((keyword && keyword !== "...") || note) && (
          <div className="min-w-0 text-left">
            {keyword && keyword !== "..." && (
              <p className="text-sm font-bold whitespace-normal text-foreground">
                {keyword}
              </p>
            )}
            {note && (
              <p className="mt-1 text-xs font-normal leading-snug whitespace-normal text-muted-foreground">
                {note}
              </p>
            )}
          </div>
        )}
      </div>
      {showActions && (
        <>
          <DottedSeparator className="mx-1 mt-3" />
          <div className="flex flex-col px-1 pt-2">
            <PartSearchActions part={component} />
            {isKanji && (
              <PopoverAction
                to={`${pathname}?${urlState}`}
                icon={<BookOpen size={14} />}
              >
                Open kanji {component}
                {keyword && keyword !== "..." && ` (${keyword})`}
              </PopoverAction>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const GlobalComponentLink = ({
  component,
  keyword,
  isKanji = false,
}: {
  component: string;
  keyword: string;
  isKanji?: boolean;
}) => (
  <GenericPopover
    modal
    contentClassName="z-[60] p-2"
    trigger={
      <button type="button" className={cnJPCardLink}>
        <JPCardInner
          label={keyword}
          character={component}
          badgeClassName={`border border-foreground/10 ${isKanji ? "border-solid" : "border-dotted"}`}
          badgeVariant="secondary"
        />
      </button>
    }
    content={
      <ComponentPopoverContent
        component={component}
        keyword={keyword}
        isKanji={isKanji}
      />
    }
  />
);

export const RadicalPopoverContent = ({
  radical,
  showSounds = true,
}: {
  radical: string;
  /** False when a sound hint next to it already gives the sounds. */
  showSounds?: boolean;
}) => {
  const { info, keyword, isKanji, name } = useRadicalSummary(radical);
  const { data: text } = useRadicalPopoverText(radical);
  const showActions = usePopoverActions();
  return (
    <div className="max-w-xs p-1" data-vaul-no-drag>
      <div className="flex gap-3 px-1">
        <PopoverGlyphBox glyph={radical} />
        {/* Drawer parts that aren't classic radicals (啇, 奄) have no radical
            info; show their keyword alone. */}
        {!info && keyword && (
          <div className="min-w-0 text-left">
            <p className="text-sm font-bold whitespace-normal text-foreground">
              {keyword}
            </p>
          </div>
        )}
        {info && (
          <div className="min-w-0 text-sm font-bold text-left whitespace-normal text-foreground">
            <p>🇯🇵 {name}</p>
            {info.cn && (
              <p>
                {"🇨🇳"} {(text?.semantic ?? []).length > 0 && "🧠 "}
                {info.cn}
              </p>
            )}
            {/* Only with checked sound examples: the sound-parts data alone is
                a learner hint, and some families in it are wrong (戈 さい). */}
            {showSounds &&
              text?.sounds != null &&
              (text.sound ?? []).length > 0 && (
                <p>🔊 {text.sounds.join("・")}</p>
              )}
          </div>
        )}
      </div>
      {showActions && (
        <>
          <DottedSeparator className="mx-1 mt-3" />
          <div className="flex flex-col px-1 pt-2">
            {info && (
              <Dialog>
                <DialogTrigger asChild>
                  <button type="button" className={popoverActionCn}>
                    <InfoIcon size={14} />
                    <PopoverActionText>
                      Learn more about radical {radical}
                    </PopoverActionText>
                  </button>
                </DialogTrigger>
                <RadicalDetailsDialogContent radical={radical} />
              </Dialog>
            )}
            <RadicalSearchAction radical={radical} />
            <PartSearchActions part={radical} />
            {isKanji && keyword && (
              <OpenKanjiAction kanji={radical} keyword={keyword} />
            )}
          </div>
        </>
      )}
    </div>
  );
};

export const GlobalRadicalLink = ({
  radical,
  keyword,
  fontSize,
}: {
  radical: string;
  keyword: string;
  fontSize?: FontSize;
}) => {
  const { isKanji } = useRadicalSummary(radical);

  return (
    <GenericPopover
      modal
      contentClassName="z-[60] p-2"
      trigger={
        <button type="button" className={cnJPCardLink}>
          <RadicalJpCard
            radical={radical}
            keyword={keyword}
            fontSize={fontSize}
            isKanji={isKanji}
          />
        </button>
      }
      content={<RadicalPopoverContent radical={radical} />}
    />
  );
};

export const FakeComponentLink = ({
  radical,
  keyword,
  fontSize,
}: {
  radical: string;
  keyword?: string;
  fontSize?: FontSize;
}) => {
  return (
    <div className={cnJPCard}>
      <JPCardInner
        label={keyword ?? "..."}
        character={radical}
        fontSize={fontSize}
        badgeClassName="border border-dotted border-foreground/10 opacity-50"
        badgeVariant="outline"
      />
    </div>
  );
};

export const GlobalKanjiLink = ({
  kanji,
  keyword,
  fontSize,
}: {
  kanji: string;
  keyword: string;
  fontSize?: FontSize;
}) => {
  const pathname = useUrlLocation();
  const urlState = useKanjiFromUrl(kanji);
  return (
    <Link to={`${pathname}?${urlState}`} className={cnJPCardLink}>
      <JPCardInner
        label={keyword}
        character={kanji}
        fontSize={fontSize}
        badgeClassName="border border-solid border-foreground/10"
      />
    </Link>
  );
};

/**
 * GlobalKanjiLink's card (keyword badge over the kanji), not a link: its badge
 * is outlined, so it doesn't read as a button.
 */
export const KanjiKeywordCard = ({
  kanji,
  keyword,
  fontSize,
}: {
  kanji: string;
  keyword: string;
  fontSize?: FontSize;
}) => (
  <div className={cnJPCard}>
    <JPCardInner
      label={keyword}
      character={kanji}
      fontSize={fontSize}
      badgeVariant="outline"
    />
  </div>
);

export const GlobalHomeHeaderLink = () => {
  return <Link to={"/"}>Kanji Heatmap</Link>;
};
