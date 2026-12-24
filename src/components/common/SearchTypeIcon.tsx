import { Component, LayoutFreeform, SquaresIntersect } from "lucide-react";

export const RadicalSearchIcon = ({ size = 24 }: { size?: number }) => (
  <LayoutFreeform size={size} />
);

export const GlyphSearchIcon = ({ size = 24 }: { size?: number }) => (
  <Component size={size} />
);

export const ScottPartSearchIcon = ({ size = 24 }: { size?: number }) => (
  <SquaresIntersect size={size} />
);
