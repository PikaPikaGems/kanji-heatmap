import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useSpeak } from "@/hooks/use-jp-speak";
import useKeyboardListener from "@/hooks/use-keyboard-listener";
import { useNextPrevKanji } from "@/hooks/use-next-prev-kanji";
import { useSetOpenedParam } from "@/hooks/routing-hooks";
import { useChangeFont } from "@/hooks/use-change-font";
import { Keyboard } from "@/components/icons";
import { checkIfInputField } from "@/lib/utils";
import { KeyboardShortcutsDialogContent } from "./KeyboardShortcutsDialogContent";

/**
 * The kanji drawer's keyboard shortcuts, and the button that lists them. The
 * button hides on touch screens; the keys still work there, for a tablet with
 * a keyboard.
 */
export const KanjiKeyboardShortcuts = ({ kanji }: { kanji: string }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const speakKanji = useSpeak(kanji);
  const kanjis = useNextPrevKanji(kanji);
  const setOpenedKanji = useSetOpenedParam();
  const nextFont = useChangeFont();

  const openKanji = (target: string | null | undefined) => {
    if (target) {
      setOpenedKanji(target);
    }
  };

  useKeyboardListener({
    ArrowLeft: (event) => {
      // Paused under the dialog, so the kanji doesn't change behind it.
      if (dialogOpen || checkIfInputField(event.target as HTMLElement)) return;
      openKanji(kanjis?.prev);
    },
    ArrowRight: (event) => {
      if (dialogOpen || checkIfInputField(event.target as HTMLElement)) return;
      openKanji(kanjis?.next);
    },
    "!": (event) => {
      if (checkIfInputField(event.target as HTMLElement)) return;
      speakKanji();
    },
  });

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative hidden w-8 h-8 rounded-xl [@media(pointer:fine)]:inline-flex"
          aria-label="Keyboard shortcuts"
          title="Keyboard Shortcuts"
        >
          <Keyboard />
        </Button>
      </DialogTrigger>
      <KeyboardShortcutsDialogContent
        kanji={kanji}
        prevKanji={kanjis?.prev}
        nextKanji={kanjis?.next}
        onOpenKanji={(target) => {
          setDialogOpen(false);
          openKanji(target);
        }}
        onSpeak={speakKanji}
        onChangeFont={nextFont}
      />
    </Dialog>
  );
};
