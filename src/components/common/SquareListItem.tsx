export const SquareListItem = ({
  label,
  color,
  cn,
}: {
  label: string;
  /** The color's name for screen readers; leave out when the label says
   * enough (a level's color depends on the picked color set). */
  color?: string;
  cn: string;
}) => {
  return (
    <li className="flex items-center justify-center space-x-1 text-xs font-bold">
      <div className={`${cn} h-4 w-4 rounded-sm`}>
        {color && <span className="sr-only">{color}</span>}
      </div>
      <span>{label}</span>
    </li>
  );
};
