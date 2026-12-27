import { Blocks, LayoutFreeform, SquaresIntersect } from "lucide-react";

export const RadicalSearchIcon = ({ size = 24 }: { size?: number }) => (
  <LayoutFreeform size={size} />
);

export const GlyphSearchIcon = ({ size = 24 }: { size?: number }) => (
  <Blocks size={size} />
);

export const ScottPartSearchIcon = ({ size = 24 }: { size?: number }) => (
  <SquaresIntersect size={size} />
);
