import { useSpeak } from "@/hooks/use-jp-speak";
import useKeyboardListener from "@/hooks/use-keyboard-listener";
import { useNextPrevKanji } from "@/hooks/use-next-prev-kanji";
import { useSetOpenedParam } from "@/hooks/routing-hooks";
import { useKeyboardShortcutsDialog } from "@/lib/keyboard-shortcuts-dialog";
import { checkIfInputField } from "@/lib/utils";

/**
 * The kanji drawer's own keys: ← → for the previous and next kanji, ! to hear
 * its reading. They work for as long as the calling component is mounted, so
 * don't call this from something that can collapse.
 */
export const useKanjiShortcutKeys = (kanji: string) => {
  const dialogOpen = useKeyboardShortcutsDialog().open;
  const speakKanji = useSpeak(kanji);
  const kanjis = useNextPrevKanji(kanji);
  const setOpenedKanji = useSetOpenedParam();

  const openKanji = (
    event: KeyboardEvent,
    target: string | null | undefined
  ) => {
    // Paused under the dialog, so the kanji doesn't change behind it.
    if (dialogOpen || checkIfInputField(event.target as HTMLElement)) return;
    if (target) setOpenedKanji(target);
  };

  useKeyboardListener({
    ArrowLeft: (event) => openKanji(event, kanjis?.prev),
    ArrowRight: (event) => openKanji(event, kanjis?.next),
    "!": (event) => {
      if (checkIfInputField(event.target as HTMLElement)) return;
      speakKanji();
    },
  });
};
