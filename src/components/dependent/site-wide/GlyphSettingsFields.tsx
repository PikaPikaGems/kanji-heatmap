import { type ReactNode, useId } from "react";
import { PartGlyph } from "@/components/common/PartGlyph";
import { RadioRow } from "@/components/shared-practice/RadioRow";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useGlyphSettings } from "@/hooks/use-glyph-settings";
import { useGlyphDrawer } from "@/kanji-worker/kanji-worker-hooks";
import { cnSectionHeading } from "@/lib/generic-cn";
import { GLYPH_TYPE_ARR, type GlyphType } from "@/lib/glyph-search";
import {
  countByType,
  countGlyphs,
  type CountedGlyph,
  GLYPH_TYPE_INFO,
  type GlyphGroupBy,
  type GlyphSettings,
} from "@/lib/glyph-settings";
import { cn } from "@/lib/utils";

const GROUP_BY_OPTIONS: { value: GlyphGroupBy; label: string }[] = [
  { value: "type", label: "Glyph Type" },
  { value: "kanji-count", label: "Kanji Count" },
  { value: "none", label: "None" },
];

const MIN_KANJI_OPTIONS: {
  value: GlyphSettings["minKanji"];
  label: string;
}[] = [
  { value: 1, label: "Show all" },
  { value: 2, label: "In 2+ kanji" },
  { value: 3, label: "In 3+ kanji" },
];

const GlyphSettingsHeading = ({ children }: { children: ReactNode }) => (
  <div className={cn(cnSectionHeading, "pb-3 mx-2 mb-1 border-b")}>
    {children}
  </div>
);

/** A bold label with a muted explanation under it, and its switch. */
const GlyphSettingSwitch = ({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => {
  const id = useId();
  return (
    <div className="flex items-start gap-4 px-2 py-3">
      <label htmlFor={id} className="flex-1 cursor-pointer">
        <span className="block text-sm font-bold leading-tight">{label}</span>
        <span className="block mt-1 text-xs leading-snug text-muted-foreground">
          {description}
        </span>
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
};

/** A bold label, an optional muted explanation, and one radio per choice. */
const GlyphSettingRadios = <V extends string | number>({
  label,
  description,
  options,
  value,
  onChange,
}: {
  label: string;
  description?: ReactNode;
  options: { value: V; label: string }[];
  value: V;
  onChange: (value: V) => void;
}) => {
  const name = useId();
  return (
    <fieldset className="px-2 py-3">
      <legend className="float-left w-full mb-2 text-sm font-bold leading-tight">
        {label}
        {description != null && (
          <span className="block mt-1 text-xs font-normal leading-snug text-muted-foreground">
            {description}
          </span>
        )}
      </legend>
      {/* -mr-4 takes back the last choice's pr-4, so 3 fit on a 360px phone. */}
      <div className="flex flex-wrap clear-both -mr-4 gap-y-2">
        {options.map((option) => (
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
  examples,
  checked,
  disabled,
  onChange,
}: {
  type: GlyphType;
  count: number;
  examples: string[];
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) => {
  const id = useId();
  const { label, description } = GLYPH_TYPE_INFO[type];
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

/** The type's usual examples that are listed, or else its first ones listed. */
const listedExamples = (type: GlyphType, glyphs: CountedGlyph[]) => {
  const listed = glyphs
    .filter((glyph) => glyph.type === type)
    .map(({ part }) => part);
  const usual = GLYPH_TYPE_INFO[type].examples.filter((glyph) =>
    listed.includes(glyph)
  );
  return usual.length > 0 ? usual : listed.slice(0, 3);
};

const GlyphTypeRows = ({
  types,
  glyphs,
  onChange,
}: {
  types: GlyphType[];
  glyphs: CountedGlyph[];
  onChange: (types: GlyphType[]) => void;
}) => {
  const counts = countByType(glyphs);
  return (
    <>
      {GLYPH_TYPE_ARR.map((type) => {
        const checked = types.includes(type);
        return (
          <GlyphTypeRow
            key={type}
            type={type}
            count={counts[type]}
            examples={listedExamples(type, glyphs)}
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
};

/**
 * Every setting of the glyph search: in the glyph drawer's popover and in
 * User Preferences → Glyph Search.
 */
export const GlyphSettingsFields = () => {
  const [settings, setSetting] = useGlyphSettings();
  const { data: drawer } = useGlyphDrawer();
  if (drawer == null) return null;

  return (
    <>
      <GlyphSettingsHeading>Glyph Types Included</GlyphSettingsHeading>
      <GlyphTypeRows
        types={settings.types}
        glyphs={countGlyphs(drawer, settings)}
        onChange={(types) => setSetting("types", types)}
      />
      <div className="mt-4">
        <GlyphSettingsHeading>Glyph Settings</GlyphSettingsHeading>
      </div>
      <GlyphSettingSwitch
        label="Show direct parts only"
        description={
          <>
            <span className="whitespace-nowrap">密 = 宓 + 山.</span> 必 is
            inside 宓, so it won&apos;t find 密.
          </>
        }
        checked={settings.directPartsOnly}
        onChange={(directPartsOnly) =>
          setSetting("directPartsOnly", directPartsOnly)
        }
      />
      <GlyphSettingSwitch
        label="Treat variants* as the same glyph"
        description={
          <>
            食 finds both 養 and 飲, so <PartGlyph part="食*" /> is hidden.
          </>
        }
        checked={settings.mergeVariants}
        onChange={(mergeVariants) => setSetting("mergeVariants", mergeVariants)}
      />
      <GlyphSettingRadios
        label="Glyphs to show"
        description="A kanji counts itself: 会 is in 2 kanji, 会 and 絵."
        options={MIN_KANJI_OPTIONS}
        value={settings.minKanji}
        onChange={(minKanji) => setSetting("minKanji", minKanji)}
      />
      <GlyphSettingSwitch
        label="Show in-between glyphs"
        description={
          <>
            <span className="whitespace-nowrap">宇 = 宀 + 二 + 亅.</span> 于 is
            inside 宇, but it isn&apos;t one of our parts for any kanji.
          </>
        }
        checked={settings.showInnerGlyphs}
        onChange={(showInnerGlyphs) =>
          setSetting("showInnerGlyphs", showInnerGlyphs)
        }
      />
      <GlyphSettingRadios
        label="Group by"
        options={GROUP_BY_OPTIONS}
        value={settings.groupBy}
        onChange={(groupBy) => setSetting("groupBy", groupBy)}
      />
      <GlyphSettingSwitch
        label="Show sound hints"
        description="A lime border marks glyphs that hint at a reading, like 青 (せい) in 晴 and 清."
        checked={settings.showSoundHints}
        onChange={(showSoundHints) =>
          setSetting("showSoundHints", showSoundHints)
        }
      />
    </>
  );
};
