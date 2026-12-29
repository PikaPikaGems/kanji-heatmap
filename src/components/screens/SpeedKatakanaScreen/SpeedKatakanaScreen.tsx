import { useRef, useState } from "react";
import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { useCoarsePointer } from "@/hooks/use-coarse-pointer";
import { useSpeedKatakanaStats } from "@/hooks/use-speed-katakana-stats";
import { useVisualViewport } from "@/hooks/use-visual-viewport";
import {
  type SaveError,
  useActivityRecorder,
} from "@/lib/engine/use-activity-recorder";
import {
  useRememberEndScreen,
  useRestoredEndScreen,
} from "@/hooks/use-remembered-end-screen";
import { summarizeChallengeSetStats } from "@/lib/speed-katakana/stats";
import { speedKatakanaPageMeta } from "@/lib/pages/practice-pages";
import { SpeedKatakanaHeader } from "./SpeedKatakanaHeader";
import { InitialScreen } from "./InitialScreen";
import { Game } from "./Game";
import { EndSession } from "./EndSession";
import { isRecordedSession, SessionStats } from "./types";
import { SPEED_KATAKANA_TOTAL_CHALLENGES } from "./constants";
import { useChallengeSearchParam } from "./use-challenge-search-param";

type Phase = "initial" | "playing" | "ended";

/** What the end screen needs to show again after a reload. */
type EndedChallenge = {
  challengeSet: number;
  progress: number;
  stats: SessionStats;
  saveError: SaveError | null;
};

const GAME = "speed_katakana";

const nextChallengeSet = (current: number) =>
  current >= SPEED_KATAKANA_TOTAL_CHALLENGES ? 1 : current + 1;

const SpeedKatakanaScreen = () => {
  useHtmlDocumentTitle(speedKatakanaPageMeta.heading);

  const { settings, selectChallengeSet, linksElsewhere } =
    useChallengeSearchParam();
  const saved = useRestoredEndScreen<EndedChallenge>(GAME);
  // A link to another challenge opens that one, not the last one's results.
  const [restored] = useState(
    saved?.challengeSet === settings.challengeSet && !linksElsewhere
      ? saved
      : null
  );
  const [phase, setPhase] = useState<Phase>(restored ? "ended" : "initial");
  const [progress, setProgress] = useState(restored?.progress ?? 0);
  const [stats, setStats] = useState<SessionStats | null>(
    restored?.stats ?? null
  );
  const { completed: completedSetsCount } = summarizeChallengeSetStats(
    useSpeedKatakanaStats()
  );
  const recorder = useActivityRecorder(restored?.saveError);
  const isCoarsePointer = useCoarsePointer();

  // Pin the play area to the area above the on-screen keyboard. See the hook.
  const viewport = useVisualViewport();

  // iOS only opens the keyboard when focus() runs inside the user gesture, but
  // the game's real input doesn't exist yet at click time (the challenge set is
  // still loading). So we focus this always-mounted primer synchronously in the
  // Start handler to open the keyboard; the game then transfers focus to its own
  // input once it mounts, which iOS keeps the keyboard open across.
  const primerRef = useRef<HTMLInputElement | null>(null);

  const ended: EndedChallenge | null =
    phase === "ended" && stats
      ? {
          challengeSet: settings.challengeSet,
          progress,
          stats,
          saveError: recorder.saveError,
        }
      : null;
  useRememberEndScreen(GAME, ended);

  const headerProgress =
    phase === "initial"
      ? (completedSetsCount / SPEED_KATAKANA_TOTAL_CHALLENGES) * 100
      : progress;

  const goToInitial = () => {
    setProgress(0);
    setPhase("initial");
  };

  const startGame = () => {
    // Must run inside the click's call stack for iOS to open the keyboard.
    primerRef.current?.focus();
    recorder.startRound();
    setProgress(0);
    setPhase("playing");
  };

  const finishGame = (sessionStats: SessionStats) => {
    if (isRecordedSession(settings)) {
      void recorder.recordRound({
        type: "speed_katakana_session_completed",
        challengeId: settings.challengeSet,
        accuracyVal: sessionStats.accuracy,
        cpmVal: sessionStats.charsPerMinute,
        pointerType: isCoarsePointer ? "coarse" : "fine",
      });
    }
    setStats(sessionStats);
    setPhase("ended");
  };

  const startNextChallenge = () => {
    primerRef.current?.focus();
    selectChallengeSet(nextChallengeSet(settings.challengeSet));
    recorder.startRound();
    setProgress(0);
    setPhase("playing");
  };

  return (
    <>
      {/*
        Off-screen but focusable. Focusing it inside the Start gesture opens the
        iOS keyboard before the game's input has mounted; focus then transfers.
      */}
      <input
        ref={primerRef}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
      />
      {/*
        One container pinned to the visual viewport — the area above the on-screen
        keyboard. The header lives in-flow at its top and the play area fills the
        rest, so both stay glued to the visible region (iOS anchors `position:
        fixed` to the layout viewport, which drifts when the keyboard opens).
        `top` tracks any iOS scroll-into-view shift; normally 0.
      */}
      <div
        className="fixed inset-x-0 flex flex-col overflow-hidden bg-background"
        style={{ top: viewport.offsetTop, height: viewport.height }}
      >
        <SpeedKatakanaHeader progress={headerProgress} />
        {/* Room for the offline banner (BottomBanner); 0 when it's hidden. */}
        <main
          className="relative flex-1 min-h-0 overflow-hidden"
          style={{ paddingBottom: "var(--bottom-banner-height, 0px)" }}
        >
          {phase === "initial" && (
            <div key="initial" className="h-full animate-fade-in">
              <InitialScreen onStart={startGame} />
            </div>
          )}

          {phase === "playing" && (
            <div
              key={`playing-${settings.challengeSet}`}
              className="h-full animate-fade-in"
            >
              <Game
                settings={settings}
                onProgress={setProgress}
                onComplete={finishGame}
                onEnd={goToInitial}
              />
            </div>
          )}

          {phase === "ended" && stats && (
            <div key="ended" className="h-full animate-fade-in">
              <EndSession
                stats={stats}
                onNext={startNextChallenge}
                onEnd={goToInitial}
                completedSets={completedSetsCount}
                saveError={recorder.saveError}
              />
            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default SpeedKatakanaScreen;
