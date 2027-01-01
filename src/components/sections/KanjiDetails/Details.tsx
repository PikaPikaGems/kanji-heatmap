import { SectionLoading } from "@/components/common/SectionLoading";
import { lazy, ReactNode, Suspense, useState } from "react";
import { Bug, Keyboard, Volume2 } from "lucide-react";
import { ExpandViewButton } from "@/components/common/ExpandViewButton";
import { WritingPracticeModal } from "@/components/production-practice-v1/WritingPracticeModal";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import { ErrorBoundary } from "@/components/error";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { BasicLoading } from "@/components/common/BasicLoading";
import { FrequencyInfo } from "./FrequencyInfo";
import { General } from "./General";
import { useKanjiShortcutKeys } from "./use-kanji-shortcut-keys";
import { ReadingUsefulness } from "./ReadingFrequencyCategory";
import { OtherWordsVocabulary } from "./OtherWordsVocabulary";
import { TextbookVocabulary } from "./TextbookVocabulary";
import { Badge } from "@/components/ui/badge";
import { outLinks } from "@/lib/external-links";
import { ExternalKanjiLinks } from "@/components/common/ExternalKanjiLinks";
import { ExternalTextLink } from "@/components/common/ExternalTextLink";
import { StructureInfo } from "./StructureInfo";
import { RepresentativeStudyWord } from "./RepresentativeStudyWord";
import {
  otherWordsTitle,
  textbookVocabularyTitle,
  useAnchorWordsTitle,
} from "./section-titles";
import { BottomBar } from "@/components/common/BottomBar";
import { KanjiWordStatusActions } from "./KanjiWordStatusActions";
import { StudyNotesAccordion } from "./StudyNotesAccordion";
import { SingleColumnViewSwitch } from "./SingleColumnViewSwitch";
import { useSingleColumnView } from "@/hooks/use-single-column-view";
import { useDrawerStart } from "@/hooks/use-mastery-page-jump";
import { cn } from "@/lib/utils";
import { YourProgressAccordion } from "./YourProgressAccordion";
import { StrokeAnimationLoadingScreen } from "./StrokeAnimationLoadingScreen";
import { InstallAppModal } from "@/components/common/InstallAppModal";
import { useAiExplainSettings } from "@/hooks/use-ai-explain";
import { hasStarterAiKey, isAiToolReady } from "@/lib/ai-explain/preferences";
import { NoticeAction } from "@/components/common/UserNotice";
import { NoteCard, NoteRow } from "@/components/common/NoteCard";
import { openKeyboardShortcuts } from "@/lib/keyboard-shortcuts-dialog";
import { openLoginDialog } from "@/lib/engine/login-dialog";
import { useAccountStatus } from "@/lib/engine/use-account-status";

export const RirikkuCTABadge = () => {
  return (
    <Badge className="w-full py-2 mb-3 rounded-md">
      <a href={outLinks.ririkku} target="_blank" rel="noopener noreferrer">
        Lyrics make Japanese stick.{" "}
        <span className="underline">{"Ririkku,"}</span> the{" Internet's"}{" "}
        coolest music player™ helps you absorb real Japanese from memorable
        songs.
      </a>
    </Badge>
  );
};

export const ImprovementCTA = () => {
  return (
    <Badge className="block w-full py-2 mb-3 text-left rounded-md">
      We strive to make our content as accurate and helpful as possible. If you
      notice an error or think the sample vocabulary or English keywords for
      this kanji could be better, please let us know on{" "}
      <ExternalTextLink href={outLinks.githubContentIssue} text="GitHub," />{" "}
      <ExternalTextLink href={outLinks.twitter} text="X/Twitter," /> or{" "}
      <ExternalTextLink href={outLinks.discord} text="Discord." /> Your feedback
      means a lot!
    </Badge>
  );
};

/**
 * Logged out: log in for more natural-sounding audio. Logged in: that
 * audio, then the AI voice (if enabled), then the device's own voice.
 */
const SpeechNote = () => {
  const status = useAccountStatus();

  if (status.kind === "signed-out") {
    return (
      <>
        <NoticeAction onClick={openLoginDialog}>Log in</NoticeAction> for more
        natural-sounding audio 🔊 🎧. Until then, speak functions use the AI
        voice (if enabled) or your {"device's"} built-in voice, which may not
        work on every device.
      </>
    );
  }
  if (status.kind === "active") {
    return (
      <>
        Speak buttons 🔊 🎧 play natural-sounding audio by default. When not
        available, the AI voice reads it (if enabled), and your {"device's"}{" "}
        built-in voice is the last fallback.
      </>
    );
  }
  return (
    <>
      Speak buttons 🔊 🎧 use your {"device's"} built-in voice, which may not
      work on every device.
    </>
  );
};

export const KanjiDetailsBottom = ({ kanji }: { kanji: string }) => {
  // Here and not in the note, which the user can collapse.
  useKanjiShortcutKeys(kanji);

  return (
    <div className="my-4">
      <NoteCard title="Note">
        <NoteRow icon={Volume2}>
          <SpeechNote />
        </NoteRow>
        <NoteRow icon={Bug}>
          We strive for accuracy, but mistakes can happen. Found a content
          issue?
          <ExternalTextLink
            href={outLinks.githubContentIssue}
            text="Suggest an edit."
          />
        </NoteRow>
        <NoteRow icon={Keyboard}>
          Use ← → to change kanji and ! to hear it.{" "}
          <NoticeAction onClick={() => openKeyboardShortcuts(kanji)}>
            See all shortcuts.
          </NoticeAction>
        </NoteRow>
      </NoteCard>

      <BottomBar
        kanji={kanji}
        optionsNode={<SingleColumnViewSwitch />}
        footerNode={<InstallAppModal />}
      />
    </div>
  );
};
const StrokeAnimation = lazy(() => import("./StrokeAnimation"));
const KanjiEssay = lazy(() => import("./KanjiEssay"));
const VisualMnemonics = lazy(() => import("./VisualMnemonics"));

/**
 * Stroke order and writing practice, with "Expand view" at the very bottom
 * that opens it in the Writing Practice modal (only here, in the drawer).
 */
const StrokeOrderAccordion = ({ kanji }: { kanji: string }) => {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <SimpleAccordion trigger={`Stroke Order · Writing Practice`}>
      <ErrorBoundary details="StrokeAnimation in KanjiDetails">
        <Suspense fallback={<StrokeAnimationLoadingScreen />}>
          <StrokeAnimation kanji={kanji} />
        </Suspense>
      </ErrorBoundary>
      <div className="flex justify-start px-4 pb-2">
        <ExpandViewButton onClick={() => setModalOpen(true)} />
      </div>
      <WritingPracticeModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        kanji={kanji}
      />
    </SimpleAccordion>
  );
};

const RepresentativeStudyWordAccordion = ({ kanji }: { kanji: string }) => (
  <SimpleAccordion trigger={useAnchorWordsTitle(kanji)} defaultOpen={false}>
    <RepresentativeStudyWord kanji={kanji} />
  </SimpleAccordion>
);

const ReadingUsefulnessAccordion = ({ kanji }: { kanji: string }) => (
  <SimpleAccordion trigger="Reading Usefulness">
    <ReadingUsefulness kanji={kanji} />
  </SimpleAccordion>
);

export const KanjiDetails = ({
  kanji,
  smallScreenNode,
}: {
  kanji: string;
  smallScreenNode: ReactNode;
}) => {
  const getInfo = useGetKanjiInfoFn();
  const [aiSettings] = useAiExplainSettings();
  const [singleColumn] = useSingleColumnView();
  // As it was when the drawer opened: changing the setting (or the page) under
  // an open drawer must not close or move what the user is reading.
  const drawerStart = useDrawerStart();
  const [startAt] = useState(drawerStart);
  const jumps = startAt !== "top";

  if (getInfo == null) {
    return <BasicLoading />;
  }

  const data = getInfo(kanji);

  return (
    <div className="py-2 mx-2">
      <KanjiWordStatusActions kanji={kanji} />
      <div className={cn("relative p-0 m-0", !singleColumn && "md:hidden")}>
        <SimpleAccordion
          trigger={`${kanji} Reference Card`}
          defaultOpen={!jumps}
        >
          {smallScreenNode}
        </SimpleAccordion>
      </div>
      <SimpleAccordion trigger={"General Information"} defaultOpen={!jumps}>
        <General kanji={kanji} />
      </SimpleAccordion>
      <StrokeOrderAccordion kanji={kanji} />
      <SimpleAccordion trigger={"Character Structure"}>
        <ErrorBoundary details="StructuralComposition in KanjiDetails">
          <StructureInfo kanji={kanji} />
        </ErrorBoundary>
      </SimpleAccordion>
      <RepresentativeStudyWordAccordion kanji={kanji} />
      <SimpleAccordion trigger={textbookVocabularyTitle(kanji)}>
        <ErrorBoundary details="TextbookVocabulary in KanjiDetails">
          <TextbookVocabulary kanji={kanji} />
        </ErrorBoundary>
      </SimpleAccordion>
      <SimpleAccordion trigger={otherWordsTitle(kanji)}>
        <ErrorBoundary details="OtherWordsVocabulary in KanjiDetails">
          <OtherWordsVocabulary kanji={kanji} />
        </ErrorBoundary>
      </SimpleAccordion>
      <ReadingUsefulnessAccordion kanji={kanji} />
      {isAiToolReady(aiSettings, "kanjiEssay") && (
        <SimpleAccordion trigger="Kanji Essay">
          <ErrorBoundary details="KanjiEssay in KanjiDetails">
            <Suspense fallback={<SectionLoading />}>
              <KanjiEssay
                key={kanji}
                kanji={kanji}
                keyword={data?.keyword ?? ""}
              />
            </Suspense>
          </ErrorBoundary>
        </SimpleAccordion>
      )}
      {/* Shown without an image key too: saved images stay viewable. */}
      {aiSettings.enabled && hasStarterAiKey(aiSettings) && (
        <SimpleAccordion trigger="Visual Mnemonics">
          <ErrorBoundary details="VisualMnemonics in KanjiDetails">
            <Suspense fallback={<SectionLoading />}>
              <VisualMnemonics
                key={kanji}
                kanji={kanji}
                keyword={data?.keyword ?? ""}
              />
            </Suspense>
          </ErrorBoundary>
        </SimpleAccordion>
      )}
      <YourProgressAccordion
        kanji={kanji}
        startOpen={jumps}
        startHere={startAt === "mastery"}
      />
      <StudyNotesAccordion
        kanji={kanji}
        startInView={jumps}
        startHere={startAt === "notes"}
      />
      <SimpleAccordion trigger={"Frequency Ranks"}>
        <FrequencyInfo freqRankInfo={data?.frequency} kanji={kanji} />
      </SimpleAccordion>
      <SimpleAccordion trigger={`External Links for ${kanji}`}>
        <div className="mt-2 text-left">
          <ExternalKanjiLinks kanji={kanji} />
        </div>
      </SimpleAccordion>
      <KanjiDetailsBottom kanji={kanji} />
    </div>
  );
};
