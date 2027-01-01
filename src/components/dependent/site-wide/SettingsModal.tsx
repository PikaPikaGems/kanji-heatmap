import {
  forwardRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { Button } from "@/components/ui/button";
import { SwitchRow } from "@/components/common/SwitchRow";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/providers/theme-hooks";
import { useCurrentFont } from "@/hooks/use-change-font";
import { useCurrentJpVoice } from "@/hooks/use-jp-voice";
import { useAvailableJpVoices } from "@/hooks/use-available-jp-voices";
import { ColorGrid } from "@/components/common/ColorGrid";
import { DEFAULT_JP_VOICE_ID, findJpVoice } from "@/lib/tts";
import { TtsNotice } from "@/components/dependent/account/TtsNotice";
import { cn } from "@/lib/utils";
import { PracticeButton } from "@/components/ui/practice-button";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { SpeakButton } from "@/components/common/SpeakButton";
import { Settings } from "lucide-react";
import { Loader2 } from "@/components/icons";
import { cnWarningText } from "@/lib/generic-cn";
import { downloadIndonesianMeanings } from "@/providers/indonesian-meanings-hooks";
import { useShowIndonesianMeanings } from "@/hooks/use-show-indonesian-meanings";
import { downloadIndonesianWordMeanings } from "@/providers/indonesian-word-meanings-hooks";
import { usePreferIndonesianGlosses } from "@/hooks/use-prefer-indonesian-glosses";
import { IndonesianMeaningsCredit } from "@/components/common/IndonesianMeaningsCredit";
import { StrokeAnimationSettingsFields } from "@/components/common/StrokeAnimationSettingsFields";
import { GlyphGraphShowFields } from "@/components/common/GlyphGraphShowFields";
import { GlyphSettingsFields } from "./GlyphSettingsFields";
import { GlyphGraphToolbar } from "@/components/common/GlyphGraphToolbar";
import {
  useGlyphGraphDefaults,
  type GlyphGraphDefaults,
} from "@/hooks/use-glyph-graph-defaults";
import { useVoiceEngine } from "@/hooks/use-ai-voice";
import { AiVoicePanel, VoiceEngineChoice } from "./AiVoiceSettings";
import { KanjiTilesSettings } from "./KanjiTilesSettings";
import { FreqBadgeStylePicker } from "./FreqBadgeStylePicker";
import { LevelColorsPicker } from "./LevelColorsPicker";
import { MasteryViewPicker } from "./MasteryViewPicker";
import { ChimePicker } from "./ChimePicker";
import { GamesSettings } from "./GamesSettings";
import { useSpeakOnWordOpen } from "@/hooks/use-speak-on-word-open";
import { useShowSingleColumnSwitch } from "@/hooks/use-single-column-view";
import { useOpenAtMastery } from "@/hooks/use-open-at-mastery";
import { masteryPageMeta } from "@/lib/pages/nav-links";
import { useWordTagTint } from "@/hooks/use-word-tag-tint";
import { VOICE_PREVIEW_TEXT } from "@/lib/ai-voice/preferences";
import {
  closeUserPreferences,
  useUserPreferencesSection,
  type UserPreferencesSection,
} from "@/lib/settings/user-preferences-dialog";

// Names line up with the active `:root` block in src/JFonts.css (jap-font-0..14).
const FONT_NAMES = [
  "BIZ UDGothic",
  "Noto Sans JP",
  "Noto Serif JP",
  "Zen Old Mincho",
  "Yuji Boku",
  "Yuji Mai",
  "Klee One",
  "Kiwi Maru",
  "Hachi Maru Pop",
  "DotGothic16",
  "Reggae One",
  "Zen Kurenaido",
  "Stick",
  "Yusei Magic",
  "Potta One",
];

/** "BIZ UDGothic" → "biz-udgothic", as in scripts/build-font-tiles.mjs. */
const fontTileSlug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const FontGrid = () => {
  const [fontIndex, setFont] = useCurrentFont();

  return (
    <div className="grid grid-cols-5 gap-2">
      {FONT_NAMES.map((name, i) => (
        // Same tiles as the writing-practice / Fill in the Kanji kanji pickers.
        <PracticeButton
          key={i}
          size="icon"
          variant={fontIndex === i ? "primary" : "secondary"}
          onClick={() => setFont(i)}
          aria-pressed={fontIndex === i}
          title={name}
          className="flex-col w-full h-auto gap-1 p-2 rounded-xl"
        >
          {/* A drawing of 字体 in this font (scripts/build-font-tiles.mjs),
              not live text: live text would download all 15 fonts. The
              mask takes the tile's text color. */}
          <span
            role="img"
            aria-label="字体"
            className="w-10 h-5 bg-current"
            style={{
              mask: `url(/svg/font-tiles/${fontTileSlug(name)}.svg) center / contain no-repeat`,
            }}
          />
          <span
            className={cn(
              "w-full truncate text-center text-[10px] font-normal tracking-normal",
              fontIndex === i ? "opacity-80" : "text-muted-foreground"
            )}
          >
            {name}
          </span>
        </PracticeButton>
      ))}
    </div>
  );
};

const JpVoiceSelect = () => {
  const [voiceId, setVoiceId] = useCurrentJpVoice();
  const availableVoices = useAvailableJpVoices();

  // Prefer an exact voiceURI match for the select value; legacy short ids
  // (e.g. "kyoko") map to the matching installed voice when possible.
  const matched = findJpVoice(availableVoices, voiceId);
  const selectValue = matched?.voiceURI ?? DEFAULT_JP_VOICE_ID;

  return (
    <div className="text-left">
      <Select value={selectValue} onValueChange={setVoiceId}>
        <SelectTrigger aria-label="Japanese text-to-speech voice">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={DEFAULT_JP_VOICE_ID}>Default</SelectItem>
          {availableVoices.map((voice) => (
            <SelectItem key={voice.voiceURI} value={voice.voiceURI}>
              {voice.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

const SpeakOnWordOpenRow = () => {
  const [speaks, setSpeaks] = useSpeakOnWordOpen();

  return (
    <div className="mb-5 text-left">
      <SwitchRow
        label="Say a word aloud when you open it"
        checked={speaks}
        onCheckedChange={setSpeaks}
        aria-label="Say a word aloud when you open it"
      />
      <p className="ml-[52px] text-xs text-muted-foreground">
        Tap a word to see its details and hear it, including the anchor words on
        the reference card.
      </p>
    </div>
  );
};

const JapaneseVoiceSection = () => {
  const [engine] = useVoiceEngine();

  return (
    <SimpleAccordion trigger="Japanese Voice">
      <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-left">
        Voice <SpeakButton word={VOICE_PREVIEW_TEXT} iconType="volume-2" />
      </div>
      <VoiceEngineChoice />
      {/* Under the choice it explains: what plays, in which order. */}
      <TtsNotice className="mb-5 -mt-2" />
      {engine === "ai" && (
        <div className="animate-fade-in-fast">
          <AiVoicePanel />
        </div>
      )}
      <div
        className={cn(
          "text-left",
          engine === "ai" && "pt-5 mt-6 border-t border-dashed"
        )}
      >
        <div className="mb-2 text-sm font-semibold">
          {engine === "ai" ? "Built-in voice (fallback)" : "Built-in voice"}
        </div>
        <JpVoiceSelect />
      </div>
    </SimpleAccordion>
  );
};

const WordTagTintRow = () => {
  const [tinted, setTinted] = useWordTagTint();

  return (
    <SwitchRow
      label="Color-tint word tags"
      checked={tinted}
      onCheckedChange={setTinted}
      aria-label="Color-tint word tags"
    />
  );
};

const OpenAtMasteryRow = () => {
  const [enabled, setEnabled] = useOpenAtMastery();
  const label = "Jump to My Mastery";

  return (
    <div className="text-left">
      <SwitchRow
        label={label}
        checked={enabled}
        onCheckedChange={setEnabled}
        aria-label={label}
      />
      <p className="ml-[52px] text-xs text-muted-foreground">
        On the {masteryPageMeta.title} page, kanji open at this section, with
        your memory notes open below it and the other sections closed.
      </p>
    </div>
  );
};

/** Not on phones, where the drawer never shows that switch. */
const ShowSingleColumnSwitchRow = () => {
  const [shown, setShown] = useShowSingleColumnSwitch();
  const label = `Show "Single Column View" switch in kanji drawer`;

  return (
    <div className="hidden md:block">
      <SwitchRow
        label={label}
        checked={shown}
        onCheckedChange={setShown}
        aria-label={label}
      />
    </div>
  );
};

const LightDarkRow = () => {
  const { theme, setTheme } = useTheme();
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <SwitchRow
      label="Use Dark mode"
      checked={isDark}
      onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
      aria-label="Toggle dark mode"
    />
  );
};

/**
 * A switch whose data downloads first: turning it on fetches the file, and
 * the setting is saved as on only once that worked; it stays off with a
 * warning if not.
 */
const DownloadSwitchRow = ({
  label,
  checked,
  setChecked,
  download,
  failedText,
  note,
}: {
  label: string;
  checked: boolean;
  setChecked: (next: boolean) => void;
  download: () => Promise<unknown>;
  failedText: string;
  note: ReactNode;
}) => {
  const [status, setStatus] = useState<"idle" | "downloading" | "error">(
    "idle"
  );

  const onCheckedChange = (next: boolean) => {
    if (!next) {
      setChecked(false);
      setStatus("idle");
      return;
    }
    setStatus("downloading");
    download()
      .then(() => {
        setChecked(true);
        setStatus("idle");
      })
      .catch(() => setStatus("error"));
  };

  return (
    <div className="text-left">
      <SwitchRow
        label={label}
        checked={checked}
        disabled={status === "downloading"}
        onCheckedChange={onCheckedChange}
        aria-label={label}
      >
        {status === "downloading" && (
          <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
            <Loader2 className="size-3.5 shrink-0 animate-spin" />
            downloading…
          </span>
        )}
      </SwitchRow>
      {status === "error" && (
        <p className={cn("mb-1 ml-[52px] text-xs", cnWarningText)}>
          {failedText}
        </p>
      )}
      <p className="ml-[52px] text-xs text-muted-foreground">{note}</p>
    </div>
  );
};

const IndonesianKanjiMeaningsRow = () => {
  const [showMeanings, setShowMeanings] = useShowIndonesianMeanings();
  return (
    <DownloadSwitchRow
      label="Show Indonesian kanji meanings"
      checked={showMeanings}
      setChecked={setShowMeanings}
      download={downloadIndonesianMeanings}
      failedText="Couldn't download Indonesian kanji meanings. Check your connection and try again."
      note={<>Shown in the kanji details.</>}
    />
  );
};

const IndonesianGlossesRow = () => {
  const [preferIndonesian, setPreferIndonesian] = usePreferIndonesianGlosses();
  return (
    <DownloadSwitchRow
      label="Prefer Indonesian vocabulary glosses"
      checked={preferIndonesian}
      setChecked={setPreferIndonesian}
      download={downloadIndonesianWordMeanings}
      failedText="Couldn't download Indonesian vocabulary glosses. Check your connection and try again."
      note={
        <>
          Shows a word&apos;s Indonesian gloss instead of the English one when
          there is one.
        </>
      }
    />
  );
};

/** The parts graph toolbar as every graph starts: layout, level, type. */
const GlyphGraphDefaultsField = () => {
  const [defaults, setDefault] = useGlyphGraphDefaults();

  return (
    <div className="mb-4 text-left">
      <span className="block mb-1 text-sm font-semibold">Starting view</span>
      <p className="mb-3 text-xs text-muted-foreground">
        Layout, level and breakdown type each parts graph opens with.
      </p>
      <div className="flex justify-start">
        <GlyphGraphToolbar
          value={defaults}
          onChange={(change) => {
            for (const [key, value] of Object.entries(change)) {
              setDefault(
                key as keyof GlyphGraphDefaults,
                value as GlyphGraphDefaults[keyof GlyphGraphDefaults]
              );
            }
          }}
        />
      </div>
    </div>
  );
};

/**
 * The app-wide User Preferences dialog, mounted once in App and opened with
 * `openUserPreferences(section)`.
 */
export const UserPreferencesDialog = () => {
  const section = useUserPreferencesSection();

  return (
    <SettingsModal
      open={section !== null}
      onOpenChange={(open) => {
        if (!open) closeUserPreferences();
      }}
      initialSection={section ?? "presentation"}
    />
  );
};

export const SettingsModalTrigger = forwardRef<
  HTMLButtonElement,
  ComponentProps<typeof Button>
>(({ onClick, ...props }, ref) => (
  <Button
    ref={ref}
    variant="outline"
    size="iconXl"
    aria-label="Open User Preferences"
    onClick={onClick}
    {...props}
  >
    <Settings className="w-[1.2rem] h-[1.2rem]" />
  </Button>
));
SettingsModalTrigger.displayName = "SettingsModalTrigger";

export const SettingsModal = ({
  open: openProp,
  onOpenChange,
  initialSection = "presentation",
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The section that starts open each time the dialog opens. */
  initialSection?: UserPreferencesSection;
} = {}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger asChild>
          <SettingsModalTrigger />
        </DialogTrigger>
      )}
      <ScrollableDialogContent
        size="md"
        title="User Preferences"
        description="Presentation, kanji tiles, Japanese voice, audio feedback, games, stroke animation, kanji parts breakdown, glyph search and preferred language preferences"
        titleClassName="text-left"
      >
        <SimpleAccordion
          trigger="Presentation"
          defaultOpen={initialSection === "presentation"}
        >
          <div className="mb-2">
            <LightDarkRow />
          </div>

          <div className="mb-4 text-left">
            <span className="block mb-2 text-sm font-semibold">
              Japanese Font
            </span>
            <FontGrid />
          </div>

          <div className="mb-4 text-left">
            <span className="block mb-2 text-sm font-semibold">
              Theme Color
            </span>
            <ColorGrid />
          </div>

          <LevelColorsPicker />

          <FreqBadgeStylePicker />

          <div className="mt-2">
            <WordTagTintRow />
            <ShowSingleColumnSwitchRow />
          </div>

          <MasteryViewPicker />

          <div className="mt-2">
            <OpenAtMasteryRow />
          </div>
        </SimpleAccordion>

        <SimpleAccordion
          trigger="Kanji Tiles"
          defaultOpen={initialSection === "kanji-tiles"}
        >
          <KanjiTilesSettings />
        </SimpleAccordion>

        <JapaneseVoiceSection />

        <SimpleAccordion trigger="Audio Feedback">
          <SpeakOnWordOpenRow />
          <ChimePicker />
        </SimpleAccordion>

        <SimpleAccordion trigger="Games">
          <GamesSettings />
        </SimpleAccordion>

        <SimpleAccordion trigger="Stroke Order">
          <p className="mb-3 text-xs text-left text-muted-foreground">
            Used for kanji details, writing practice, and production practice.
          </p>
          <StrokeAnimationSettingsFields />
        </SimpleAccordion>

        <SimpleAccordion trigger="Kanji Parts Breakdown">
          <GlyphGraphDefaultsField />
          <p className="mb-3 text-xs text-left text-muted-foreground">
            What each part of the parts graph shows. Also in the graph&apos;s
            own settings.
          </p>
          <GlyphGraphShowFields />
        </SimpleAccordion>

        <SimpleAccordion trigger="Glyph Search">
          <p className="px-2 mb-1 text-xs text-left text-muted-foreground">
            Also in the glyph drawer&apos;s own settings.
          </p>
          <div className="mt-4 text-left">
            <GlyphSettingsFields />
          </div>
        </SimpleAccordion>

        <SimpleAccordion trigger="Preferred Languages">
          <p className="mb-3 text-xs text-left text-muted-foreground">
            English is used by default.
          </p>
          <IndonesianKanjiMeaningsRow />
          <IndonesianGlossesRow />
          <p className="mt-3 text-xs text-left text-muted-foreground">
            <IndonesianMeaningsCredit />
          </p>
        </SimpleAccordion>
      </ScrollableDialogContent>
    </Dialog>
  );
};
