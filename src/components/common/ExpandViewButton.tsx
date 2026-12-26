import { Maximize2 } from "lucide-react";
import { TextActionButton } from "@/components/common/AiActionButtons";

/** The one "Expand view" action: opens a drawer section, roomier, in a modal. */
export const ExpandViewButton = ({ onClick }: { onClick: () => void }) => (
  <TextActionButton icon={<Maximize2 size={14} />} onClick={onClick}>
    Expand view
  </TextActionButton>
);
