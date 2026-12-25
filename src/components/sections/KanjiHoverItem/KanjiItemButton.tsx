import { forwardRef, useContext } from "react";
import { ReportBugIconBtn } from "@/components/common/ReportBugIconBtn";
import {
  loadingCn,
  useItemBtnCn,
  useItemType,
} from "./kanji-item-button-hooks";
import { ExpandedBtnContent } from "./ExpandedBtnContent";
import { useSetOpenedParam } from "@/hooks/routing-hooks";
import { TileToggleContext } from "./tile-toggle-context";

export const KanjiBtnErrorFallback = () => {
  return (
    <div className={`${loadingCn} h-full`}>
      <ReportBugIconBtn />
    </div>
  );
};

interface TriggerProps {
  onClick?: () => void;
  kanji: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

// forwardRef required: rendered as the child of `<HoverCardTrigger asChild>`
// in HoverKanji — Radix injects a ref to anchor the hover card to this button.
const KanjiItemButton = forwardRef<HTMLButtonElement, TriggerProps>(
  (props, ref) => {
    const { kanji, onClick, ...rest } = props;
    const btnCn = useItemBtnCn(kanji);
    const itemType = useItemType();
    const openKanji = useSetOpenedParam();
    const tileToggle = useContext(TileToggleContext);
    const onTap = tileToggle?.toggle ?? openKanji;
    const pressed = tileToggle?.isOn(kanji);

    if (itemType === "compact") {
      return (
        <button
          className={`${btnCn}`}
          aria-pressed={pressed}
          onClick={(e) => {
            onClick?.();
            onTap(kanji, e.currentTarget);
          }}
          ref={ref}
          {...rest}
        >
          {kanji}
        </button>
      );
    }

    return (
      <button
        className={`${btnCn}`}
        aria-pressed={pressed}
        onClick={(e) => {
          onClick?.();
          onTap(kanji, e.currentTarget);
        }}
        ref={ref}
        {...rest}
      >
        <ExpandedBtnContent kanji={kanji} />
      </button>
    );
  }
);

KanjiItemButton.displayName = "KanjiItemButton";

const KanjiItemSimpleButton = ({
  kanji,
  onClick,
}: {
  kanji: string;
  onClick: () => void;
}) => {
  const btnCn = useItemBtnCn(kanji, { cardType: "expanded" });
  const setKanji = useSetOpenedParam();

  return (
    <button
      className={`${btnCn} w-full`}
      onClick={() => {
        onClick();
        setKanji(kanji);
      }}
    >
      <ExpandedBtnContent kanji={kanji} />
    </button>
  );
};

export { KanjiItemButton, KanjiItemSimpleButton };
