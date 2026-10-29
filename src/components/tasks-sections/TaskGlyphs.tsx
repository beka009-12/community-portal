import type { FC } from "react";
import type { MyTaskPriority, MyTaskStatus } from "@/src/api/generated/models";

interface IStatusGlyphProps {
  status: MyTaskStatus | undefined;
  size?: number;
}

// How far along the board a task is: an empty ring, then a half, three
// quarters and a full pie. Takes the colour of the text around it.
export const StatusGlyph: FC<IStatusGlyphProps> = ({ status, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
    {status === "In_progress" && <path d="M10 10V5a5 5 0 0 1 0 10z" />}
    {status === "Review" && <path d="M10 10V5a5 5 0 1 1-5 5z" />}
    {status === "Done" && <circle cx="10" cy="10" r="5" />}
  </svg>
);

const PRIORITY_LEVEL: Record<MyTaskPriority, number> = { Low: 1, Medium: 2, High: 3, Critical: 4 };
const BAR_HEIGHTS = [4, 7, 10, 13];

interface IPriorityGlyphProps {
  priority: MyTaskPriority | undefined;
}

// Four rising bars, as many lit as the priority is high.
export const PriorityGlyph: FC<IPriorityGlyphProps> = ({ priority }) => {
  const level = priority ? PRIORITY_LEVEL[priority] : 0;
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      {BAR_HEIGHTS.map((height, index) => (
        <rect
          key={height}
          x={0.75 + index * 4}
          y={14.5 - height}
          width="2.5"
          height={height}
          rx="1"
          opacity={index < level ? 1 : 0.25}
        />
      ))}
    </svg>
  );
};
