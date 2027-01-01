import type { ReactNode } from "react";
import { Tabs } from "@/components/ui/tabs";
import { DottedSeparator } from "@/components/ui/dotted-separator";
import {
  SegmentedTabsList,
  type SegmentedTabOption,
} from "@/components/ui/segmented-tabs";
import { ResetToDefaultsButton } from "@/components/common/AiActionButtons";
import { ItemTypeSwitch } from "@/components/common/ItemTypeSwitch";
import { ExpandedBtnContent } from "@/components/sections/KanjiHoverItem/ExpandedBtnContent";
import { useItemBtnCn } from "@/components/sections/KanjiHoverItem/kanji-item-button-hooks";
import { TILE_SIZE } from "@/components/screens/ListScreen/KanjiList/useVirtualDims";
import {
  ItemSettings,
  TILE_EDGE_DEFAULTS,
  TileCorners,
  TileEdge,
  TileOtherWidth,
  TileWidth,
} from "@/lib/settings/settings";
import {
  defaultItemSettingsValue,
  useItemSettings,
  useItemSettingsDispatch,
} from "@/providers/item-settings-hooks";
import { cnSelectedChoiceCard } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { SwitchRow } from "@/components/common/SwitchRow";
import { useKanjiHoverPreview } from "@/hooks/use-kanji-hover-preview";

type TileOverrides = Parameters<typeof useItemBtnCn>[1];

// Kanji from every JLPT level and from different school grades, so the
// preview shows several border colors whichever border meaning is picked.
// 日 N5 grade 1, 思 N4 grade 2, 様 N3 grade 3, 確 N2 grade 5, 貴 N1 grade 6,
// 僕 N1 secondary school.
const COMPACT_PREVIEW = ["日", "思", "様", "確", "貴", "僕"];
const EXPANDED_PREVIEW = ["思", "確"];

/**
 * A real kanji tile (same classes and heatmap colors as the grid), in a box
 * the grid's cell size so it lines up like the grid.
 */
const PreviewTile = ({
  kanji,
  overrides,
  className,
}: {
  kanji: string;
  overrides?: TileOverrides;
  className?: string;
}) => {
  const btnCn = useItemBtnCn(kanji, overrides);
  const settings = useItemSettings();
  const cardType = overrides?.cardType ?? settings.cardType;
  const size = TILE_SIZE[cardType === "compact" ? "sm" : "lg"];

  return (
    <span className="flex pr-1" style={{ width: size.width }}>
      <span className={cn("inline-block text-center", btnCn, className)}>
        {cardType === "compact" ? kanji : <ExpandedBtnContent kanji={kanji} />}
      </span>
    </span>
  );
};

/**
 * The grid as it will look, under the compact / expanded switch; press a tile
 * to see it press in.
 */
const TilesPreview = () => {
  const { cardType } = useItemSettings();
  const setItemSetting = useItemSettingsDispatch();
  const kanjis = cardType === "compact" ? COMPACT_PREVIEW : EXPANDED_PREVIEW;

  return (
    <div className="p-3 mb-4 border rounded-2xl bg-muted/40">
      <div className="text-xs font-semibold tracking-widest text-center uppercase text-muted-foreground">
        Preview
      </div>
      <DottedSeparator className="mt-2 mb-3" />
      {/* Same switch as the Item Presentation popover. Above the tiles, so it
          stays put when they change height. */}
      <div className="flex justify-center mb-3">
        <ItemTypeSwitch
          value={cardType !== "compact"}
          setValue={(v) =>
            setItemSetting("cardType", v === false ? "compact" : "expanded")
          }
        />
      </div>
      <div
        key={cardType}
        className="flex flex-wrap justify-center animate-fade-in-fast"
        aria-hidden
      >
        {kanjis.map((kanji) => (
          <button
            key={kanji}
            type="button"
            tabIndex={-1}
            className="cursor-default"
          >
            <PreviewTile kanji={kanji} />
          </button>
        ))}
      </div>
    </div>
  );
};

const EDGE_CHOICES: { edge: TileEdge; name: string }[] = [
  { edge: "even", name: "Even" },
  { edge: "bottom", name: "Bottom" },
  { edge: "left", name: "Left" },
];

/**
 * One card per accent edge. The picked card's tile is the current settings;
 * the others show the widths picking them applies (TILE_EDGE_DEFAULTS).
 */
const AccentEdgePicker = () => {
  const { tileEdge } = useItemSettings();
  const setItemSetting = useItemSettingsDispatch();

  const pick = (edge: TileEdge) => {
    setItemSetting("tileEdge", edge);
    const defaults = TILE_EDGE_DEFAULTS[edge];
    if (defaults.tileEvenWidth) {
      setItemSetting("tileEvenWidth", defaults.tileEvenWidth);
    }
    if (defaults.tileAccentWidth) {
      setItemSetting("tileAccentWidth", defaults.tileAccentWidth);
    }
    if (defaults.tileOtherWidth) {
      setItemSetting("tileOtherWidth", defaults.tileOtherWidth);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-2">
      {EDGE_CHOICES.map(({ edge, name }) => {
        const selected = tileEdge === edge;
        return (
          <button
            key={edge}
            type="button"
            aria-pressed={selected}
            onClick={() => pick(edge)}
            className={cn(
              "flex flex-col items-center gap-1.5 px-1 py-3 border-2 rounded-2xl transition-colors",
              selected
                ? cnSelectedChoiceCard
                : "border-border hover:border-muted-foreground"
            )}
          >
            <PreviewTile
              kanji="漢"
              overrides={
                selected
                  ? { cardType: "compact" }
                  : {
                      cardType: "compact",
                      tileEdge: edge,
                      ...TILE_EDGE_DEFAULTS[edge],
                    }
              }
              className="pointer-events-none"
            />
            <span className="text-sm font-bold">{name}</span>
          </button>
        );
      })}
    </div>
  );
};

/** A line as thick as an option's edge, drawn before its label. */
const LineGlyph = ({ width }: { width: number }) => (
  <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden>
    <line
      x1="2"
      y1="5"
      x2="16"
      y2="5"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
    />
  </svg>
);

/** A corner as round as an option's tiles, drawn before its label. */
const CornerGlyph = ({ radius }: { radius: number }) => (
  <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden>
    <path
      d={`M2 11 V${2 + radius} Q2 2 ${2 + radius} 2 H13`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const withGlyph = (glyph: ReactNode, text: string) => (
  <span className="inline-flex items-center gap-1.5">
    {glyph}
    {text}
  </span>
);

const EVEN_WIDTH_OPTIONS: SegmentedTabOption<TileWidth>[] = [
  { value: "thin", label: withGlyph(<LineGlyph width={1.5} />, "Thin") },
  { value: "medium", label: withGlyph(<LineGlyph width={3} />, "Medium") },
  { value: "thick", label: withGlyph(<LineGlyph width={5} />, "Thick") },
];

const ACCENT_WIDTH_OPTIONS: SegmentedTabOption<TileWidth>[] = [
  { value: "thin", label: withGlyph(<LineGlyph width={3} />, "Thin") },
  { value: "medium", label: withGlyph(<LineGlyph width={5} />, "Medium") },
  { value: "thick", label: withGlyph(<LineGlyph width={7} />, "Thick") },
];

const OTHER_WIDTH_OPTIONS: SegmentedTabOption<TileOtherWidth>[] = [
  {
    value: "hairline",
    label: withGlyph(<LineGlyph width={0.8} />, "Hairline"),
  },
  { value: "thin", label: withGlyph(<LineGlyph width={2} />, "Thin") },
];

const CORNER_OPTIONS: SegmentedTabOption<TileCorners>[] = [
  { value: "small", label: withGlyph(<CornerGlyph radius={2} />, "Small") },
  { value: "medium", label: withGlyph(<CornerGlyph radius={5} />, "Medium") },
  { value: "large", label: withGlyph(<CornerGlyph radius={8} />, "Large") },
];

type SettingKey =
  | "tileEvenWidth"
  | "tileAccentWidth"
  | "tileOtherWidth"
  | "tileCorners";

/** A labeled segmented control bound to one tile setting. */
const TileSettingField = <K extends SettingKey>({
  setting,
  label,
  options,
}: {
  setting: K;
  label: string;
  options: SegmentedTabOption<ItemSettings[K]>[];
}) => {
  const value = useItemSettings()[setting];
  const setItemSetting = useItemSettingsDispatch();

  return (
    <div className="mb-4 text-left">
      <span className="block mb-2 text-sm font-semibold">{label}</span>
      <Tabs
        value={value}
        onValueChange={(next) =>
          setItemSetting(setting, next as ItemSettings[K])
        }
      >
        <SegmentedTabsList
          value={value}
          label={label}
          options={options}
          className="w-full text-xs"
        />
      </Tabs>
    </div>
  );
};

/** The width settings that apply to the picked accent edge. */
const EdgeWidthFields = () => {
  const { tileEdge } = useItemSettings();

  if (tileEdge === "even") {
    return (
      <div key="even" className="animate-fade-in-fast">
        <TileSettingField
          setting="tileEvenWidth"
          label="Edge thickness"
          options={EVEN_WIDTH_OPTIONS}
        />
      </div>
    );
  }

  return (
    <div key="accent" className="animate-fade-in-fast">
      <TileSettingField
        setting="tileAccentWidth"
        label="Accent thickness"
        options={ACCENT_WIDTH_OPTIONS}
      />
      <TileSettingField
        setting="tileOtherWidth"
        label="Other edges"
        options={OTHER_WIDTH_OPTIONS}
      />
    </div>
  );
};

const TILE_SETTING_KEYS = [
  "tileEdge",
  "tileEvenWidth",
  "tileAccentWidth",
  "tileOtherWidth",
  "tileCorners",
] as const;

const ResetTilesButton = () => {
  const settings = useItemSettings();
  const setItemSetting = useItemSettingsDispatch();
  const defaults = defaultItemSettingsValue;

  return (
    <ResetToDefaultsButton
      // Centered under the controls, like Stroke Order's reset.
      className="flex mx-auto"
      disabled={TILE_SETTING_KEYS.every(
        (key) => settings[key] === defaults[key]
      )}
      onClick={() => {
        TILE_SETTING_KEYS.forEach((key) => setItemSetting(key, defaults[key]));
      }}
    />
  );
};

const HoverPreviewRow = () => {
  const [preview, setPreview] = useKanjiHoverPreview();

  return (
    <div>
      <SwitchRow
        label="Preview kanji on hover"
        checked={preview}
        onCheckedChange={setPreview}
        aria-label="Preview kanji on hover"
      />
      <p className="ml-[52px] text-xs text-muted-foreground">
        Shows a kanji&apos;s card when you rest the pointer on its tile in the
        heatmap.
      </p>
    </div>
  );
};

/** User Preferences → Kanji Tiles. */
export const KanjiTilesSettings = () => {
  return (
    <div className="text-left">
      <HoverPreviewRow />
      <DottedSeparator className="my-3 border-muted-foreground/30" />
      <TilesPreview />

      <div className="mb-4">
        <span className="block mb-2 text-sm font-semibold">Accent edge</span>
        <AccentEdgePicker />
      </div>
      <EdgeWidthFields />
      <TileSettingField
        setting="tileCorners"
        label="Roundness"
        options={CORNER_OPTIONS}
      />
      <ResetTilesButton />
    </div>
  );
};
