import type { ComponentProps, ReactNode } from "react";
import { Switch } from "@/components/ui/switch";

/** A switch with its label, as User Preferences lists them. */
export const SwitchRow = ({
  label,
  children,
  ...switchProps
}: ComponentProps<typeof Switch> & {
  label: string;
  children?: ReactNode;
}) => (
  <div className="flex items-center py-2">
    <Switch {...switchProps} />
    <span className="flex items-center gap-1.5 px-2 text-sm font-semibold">
      {label}
      {children}
    </span>
  </div>
);
