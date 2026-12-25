import { ReactNode, useState } from "react";
import { FrequencyType } from "@/lib/options/options-types";
import {
  useItemSettings,
  useItemSettingsDispatch,
} from "@/providers/item-settings-hooks";

import { DottedSeparator } from "@/components/ui/dotted-separator";

import { LabeledCheckbox } from "@/components/common/LabeledCheckbox";
import { FrequencyRankDataSource } from "@/components/common/freq/FrequencyRankDataSource";
import { GradientLegend } from "@/components/common/GradientLegend";
import { ItemTypeSwitch } from "@/components/common/ItemTypeSwitch";
import { JLPTBordersMeanings } from "@/components/common/jlpt/JLPTBorderMeanings";
import { StudyStatusBorderMeanings } from "@/components/common/StudyStatusBorderMeanings";
import { JouyouGradeBordersMeanings } from "@/components/common/JouyouGradeBorderMeanings";
import { FreqGradientInfoIcon } from "@/components/common/freq/FreqGradientInfoIcon";
import { useBgSrc, useBgSrcDispatch } from "@/hooks/routing-hooks";
import BasicSelect from "@/components/common/BasicSelect";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { BorderColorMeaning } from "@/lib/settings/settings";
import { openUserPreferences } from "@/lib/settings/user-preferences-dialog";
import { TextActionButton } from "@/components/common/AiActionButtons";

export const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-4 mb-2 font-bold border-b-2 border-dotted">{children}</h2>
);

/** What `/` colors its tiles by, shared with /bookmarks/edit. */
export const FrequencyColorSettings = () => {
  const initialState = useBgSrc();
  const dispatch = useBgSrcDispatch();

  const [shouldAttachMeaning, setShouldAttachMeaning] = useState(
    initialState !== "none"
  );

  return (
    <>
      <LabeledCheckbox
        label="Attach Background Color Meaning"
        value={shouldAttachMeaning}
        onChange={(v) => {
          if (v === false) {
            dispatch("none");
          }
          setShouldAttachMeaning(v);
        }}
      />
      {shouldAttachMeaning && (
        <div className="animate-fade-in">
          <GradientLegend />
          {/* mx-1.5: room for the select's focus ring, which the popover clips. */}
          <div className="mx-1.5">
            <FrequencyRankDataSource
              value={initialState}
              setValue={(v) => {
                dispatch(v as FrequencyType);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
};

/** Compact or expanded tiles, and the link to the tile style settings. */
export const DesignSettings = () => {
  const { cardType } = useItemSettings();
  const dispatch = useItemSettingsDispatch();

  return (
    <>
      <H2>Design</H2>
      <ItemTypeSwitch
        value={cardType !== "compact"}
        setValue={(v) => {
          dispatch("cardType", v === false ? "compact" : "expanded");
        }}
      />
      {/* Style and roundness live in User Preferences → Kanji Tiles. */}
      <TextActionButton
        className="-ml-1 text-xs text-muted-foreground"
        onClick={() => openUserPreferences("kanji-tiles")}
      >
        Customize kanji tiles…
      </TextActionButton>
    </>
  );
};

/** Design and border color settings, shared with /mastery. */
export const CardStateSettings = () => {
  const cardState = useItemSettings();
  const dispatch = useItemSettingsDispatch();
  // Study status comes from the account, so builds without the engine don't
  // offer it. A saved "study-status" choice shows as "none" there (the same
  // borders, since nothing is bookmarked or reviewing).
  const hasStudyStatus = !isAccountUiHidden(useAccountStatus());
  const borderColorMeaning =
    !hasStudyStatus && cardState.borderColorMeaning === "study-status"
      ? "none"
      : cardState.borderColorMeaning;

  return (
    <>
      <DesignSettings />
      <H2>Border Color Meaning</H2>
      {/* mx-1.5: room for the select's focus ring, which the popover clips. */}
      <div className="mx-1.5">
        <BasicSelect
          value={borderColorMeaning}
          onChange={(v) =>
            dispatch("borderColorMeaning", v as BorderColorMeaning)
          }
          label="Border Color Meaning"
          isLabelSrOnly={true}
          options={[
            { value: "jlpt", label: "JLPT Level" },
            ...(hasStudyStatus
              ? [{ value: "study-status", label: "Study Status" }]
              : []),
            { value: "grade", label: "Jouyou Grade" },
            { value: "none", label: "None" },
          ]}
        />
      </div>
      {borderColorMeaning === "jlpt" && (
        <div key="jlpt" className="animate-fade-in">
          <JLPTBordersMeanings />
        </div>
      )}
      {borderColorMeaning === "study-status" && (
        <div key="study-status" className="animate-fade-in">
          <StudyStatusBorderMeanings />
        </div>
      )}
      {borderColorMeaning === "grade" && (
        <div key="grade" className="animate-fade-in">
          <JouyouGradeBordersMeanings />
        </div>
      )}
    </>
  );
};

/** The popover's title and body frame; /mastery fills it with its own sections. */
export const ItemPresentationSettingsFrame = ({
  children,
}: {
  children: ReactNode;
}) => {
  return (
    <article className="text-left">
      <h1 className="flex items-center pb-0 mb-0 space-x-2 text-lg font-bold">
        Item Presentation Settings
      </h1>
      <DottedSeparator className="p-0 m-0" />
      {children}
    </article>
  );
};

export const ItemPresentationSettingsContent = () => {
  return (
    <ItemPresentationSettingsFrame>
      <CardStateSettings />
      <H2>
        Background Color Meaning <FreqGradientInfoIcon />
      </H2>
      <FrequencyColorSettings />
    </ItemPresentationSettingsFrame>
  );
};
