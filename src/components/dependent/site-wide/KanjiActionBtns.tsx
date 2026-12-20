import { CopyButton } from "@/components/common/CopyButton";
import { SpeakButton } from "@/components/common/SpeakButton";
import { ShareStatusIcon } from "@/components/common/ShareStatusIcon";
import { Button } from "@/components/ui/button";
import { URL_PARAMS } from "@/lib/settings/url-params";
import { outLinks } from "@/lib/external-links";
import ChangeFontButton from "./ChangeFontButton";
import { DotIcon, Search } from "../../icons";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  ComponentSearchAction,
  RadicalSearchAction,
} from "../routing/global-links";
import { NextPrevLinks } from "../routing/NextPrevLinks";
import { useRadicals } from "@/kanji-worker/kanji-worker-hooks";
import { isKnownRadical } from "@/lib/radicals";
import { useComponentSearchEntry } from "@/components/sections/KanjiDetails/use-component-search-entry";
import { SITE_SHARE_TEXT, useShareOrCopy } from "@/hooks/use-share-or-copy";
import { GlyphGraphButton } from "@/components/common/GlyphGraphModal";

const kanjiPageUrl = (kanji: string) =>
  `${outLinks.site}/?${URL_PARAMS.openKanji}=${kanji}`;

const ShareKanjiButton = ({ kanji }: { kanji: string }) => {
  const { share, copied } = useShareOrCopy();
  const url = kanjiPageUrl(kanji);

  return (
    <Button
      variant={"outline"}
      size="iconXl"
      className="relative"
      aria-label={copied ? "Link copied" : "Share link"}
      onClick={(e) => {
        share({
          title: `Kanji Heatmap · ${kanji}`,
          text: SITE_SHARE_TEXT,
          url,
        });
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <ShareStatusIcon copied={copied} />
    </Button>
  );
};

/**
 * One search button that opens a popover with "Search kanji by radical 五"
 * and "Search kanji by component 五", each only when the kanji is in that
 * search's drawer; no button when it is in neither.
 */
const KanjiSearchButton = ({ kanji }: { kanji: string }) => {
  const radicals = useRadicals();
  const componentEntry = useComponentSearchEntry(kanji);
  const isRadical = isKnownRadical(kanji, radicals);
  if (!isRadical && componentEntry == null) return null;
  return (
    <GenericPopover
      modal
      trigger={
        <Button
          variant={"outline"}
          size="iconXl"
          aria-label={`Search kanji by ${kanji}`}
        >
          <Search />
        </Button>
      }
      content={
        <div className="flex flex-col px-2 py-1" data-vaul-no-drag>
          {isRadical && <RadicalSearchAction radical={kanji} />}
          {componentEntry != null && (
            <ComponentSearchAction component={kanji} />
          )}
        </div>
      }
    />
  );
};

export const KanjiActions = ({ kanji }: { kanji: string }) => {
  return (
    <>
      <GlyphGraphButton kanji={kanji} />
      <SpeakButton word={kanji} iconType="headphones" />
      <CopyButton textToCopy={kanji} iconType="clipboard" />
      <CopyButton textToCopy={kanjiPageUrl(kanji)} iconType="link" />
      <ShareKanjiButton kanji={kanji} />
      <KanjiSearchButton kanji={kanji} />
    </>
  );
};
export const KanjiActionsBtns = ({ kanji }: { kanji: string }) => {
  return (
    <>
      <div className="flex flex-wrap items-center gap-1 px-4 py-3">
        <NextPrevLinks currentKanji={kanji} />
        <div className="border-2 rounded-lg">
          <ChangeFontButton />
        </div>
        <DotIcon className="w-3 m-0" />
        <ShareKanjiButton kanji={kanji} />
        <CopyButton textToCopy={kanjiPageUrl(kanji)} iconType="link" />
      </div>
    </>
  );
};
