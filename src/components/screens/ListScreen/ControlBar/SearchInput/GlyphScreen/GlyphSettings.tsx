import { type ReactNode, useId } from "react";
import { Settings2 } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import { PartGlyph } from "@/components/common/PartGlyph";
import { RadioRow } from "@/components/shared-practice/RadioRow";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { cnDottedUnderlineTrigger, cnSectionHeading } from "@/lib/generic-cn";
import { GLYPH_TYPE_ARR, type GlyphType } from "@/lib/glyph-search";
import { cn } from "@/lib/utils";
import {
  GLYPH_TYPE_INFO,
  type GlyphGroupBy,
  type GlyphListSettings,
} from "./glyph-settings";

const GROUP_BY_OPTIONS: { value: GlyphGroupBy; label: string }[] = [
  { value: "kanji-count", label: "How many kanji" },
  { value: "type", label: "Glyph type" },
  { value: "none", label: "None" },
];

const SettingsHeading = ({ children }: { children: ReactNode }) => (
  <div className={cn(cnSectionHeading, "pb-3 mx-2 mb-1 border-b")}>
    {children}
  </div>
);

const DirectPartsSwitch = ({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => {
  const id = useId();
  return (
    <div className="flex items-start gap-4 px-2 py-3">
      <label htmlFor={id} className="flex-1 cursor-pointer">
        <span className="block text-sm font-bold leading-tight">
          Show direct parts only
        </span>
        <span className="block mt-1 text-xs leading-snug text-muted-foreground">
          <span className="whitespace-nowrap">密 = 宓 + 山.</span> 必 is inside
          宓, so it won&apos;t find 密.
        </span>
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
};

const GroupByRadios = ({
  value,
  onChange,
}: {
  value: GlyphGroupBy;
  onChange: (groupBy: GlyphGroupBy) => void;
}) => {
  const name = useId();
  return (
    <fieldset className="px-2 py-3">
      <legend className="float-left w-full mb-2 text-sm font-bold leading-tight">
        Group by
      </legend>
      <div className="flex flex-wrap clear-both gap-y-2">
        {GROUP_BY_OPTIONS.map((option) => (
          <RadioRow
            key={option.value}
            name={name}
            value={option.value}
            current={value}
            label={option.label}
            onChange={onChange}
          />
        ))}
      </div>
    </fieldset>
  );
};

/** One type's checkbox, with what it is, how many there are and examples. */
const GlyphTypeRow = ({
  type,
  count,
  checked,
  disabled,
  onChange,
}: {
  type: GlyphType;
  count: number;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) => {
  const id = useId();
  const { label, description, examples } = GLYPH_TYPE_INFO[type];
  return (
    <div
      className="flex items-center gap-3 px-2 py-3"
      title={disabled ? "At least one glyph type stays shown" : undefined}
    >
      <Checkbox
        id={id}
        className="self-start mt-0.5"
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onChange(value === true)}
      />
      <label
        htmlFor={id}
        className="flex items-center flex-1 min-w-0 gap-3 cursor-pointer"
      >
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold leading-tight">
            {label}{" "}
            <span className="font-normal text-muted-foreground">({count})</span>
          </span>
          <span className="block mt-1 text-xs leading-snug text-muted-foreground">
            {description}
          </span>
        </span>
        <span className="flex gap-2 text-xl leading-none kanji-font shrink-0">
          {examples.map((glyph) => (
            <span key={glyph}>
              <PartGlyph part={glyph} />
            </span>
          ))}
        </span>
      </label>
    </div>
  );
};

const GlyphTypeRows = ({
  types,
  counts,
  onChange,
}: {
  types: GlyphType[];
  counts: Record<GlyphType, number>;
  onChange: (types: GlyphType[]) => void;
}) => (
  <>
    {GLYPH_TYPE_ARR.map((type) => {
      const checked = types.includes(type);
      return (
        <GlyphTypeRow
          key={type}
          type={type}
          count={counts[type]}
          checked={checked}
          disabled={checked && types.length === 1}
          onChange={(include) =>
            onChange(
              GLYPH_TYPE_ARR.filter((other) =>
                other === type ? include : types.includes(other)
              )
            )
          }
        />
      );
    })}
  </>
);

/** What is on now: "All types", or "3 of 5 types · direct parts only". */
const settingsSummary = (types: GlyphType[], directPartsOnly: boolean) => {
  const total = GLYPH_TYPE_ARR.length;
  const typesText =
    types.length === total ? "All types" : `${types.length} of ${total} types`;
  return directPartsOnly ? `${typesText} · direct parts only` : typesText;
};

/** One line saying what the glyph drawer shows; it opens every setting. */
export const GlyphSettings = ({
  directPartsOnly,
  onDirectPartsOnlyChange,
  listSettings,
  onListSettingsChange,
  counts,
}: {
  directPartsOnly: boolean;
  onDirectPartsOnlyChange: (directPartsOnly: boolean) => void;
  listSettings: GlyphListSettings;
  onListSettingsChange: (settings: GlyphListSettings) => void;
  counts: Record<GlyphType, number>;
}) => (
  <GenericPopover
    modal
    focusOnOpen={false}
    contentClassName="w-[min(100vw-2rem,24rem)] p-0"
    trigger={
      <button
        type="button"
        className={cn(cnDottedUnderlineTrigger, "text-xs font-bold")}
      >
        <Settings2 size={15} className="shrink-0" />
        <span className="sr-only">Glyph settings: </span>
        {settingsSummary(listSettings.types, directPartsOnly)}
      </button>
    }
    content={
      <div className="px-3 pt-5 pb-3 text-left" data-vaul-no-drag>
        <SettingsHeading>Glyph Settings</SettingsHeading>
        <DirectPartsSwitch
          checked={directPartsOnly}
          onChange={onDirectPartsOnlyChange}
        />
        <GroupByRadios
          value={listSettings.groupBy}
          onChange={(groupBy) =>
            onListSettingsChange({ ...listSettings, groupBy })
          }
        />
        <div className="mt-4">
          <SettingsHeading>Glyph Types Included</SettingsHeading>
        </div>
        <GlyphTypeRows
          types={listSettings.types}
          counts={counts}
          onChange={(types) => onListSettingsChange({ ...listSettings, types })}
        />
      </div>
    }
  />
);
