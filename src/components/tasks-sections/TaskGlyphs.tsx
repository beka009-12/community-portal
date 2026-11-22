import type { CSSProperties, FC } from "react";
import type { MyTaskPriority, MyTaskStatus, MyTaskType } from "@/src/api/generated/models";
import scss from "./Tasks.module.scss";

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

// Label hues (src/lib/tasks.ts), so a type tile reads like a label plate:
// a bug takes the danger red on purpose, a feature the «done» green.
const TYPE_HUE: Record<MyTaskType, number> = { Task: 238, Bug: 27, Feature: 145, Improvement: 305 };

type HueStyle = CSSProperties & Record<"--label-hue", number>;

interface ITypeGlyphProps {
  type: MyTaskType | undefined;
}

// A tinted tile per task type, the way trackers mark a row before its title.
export const TypeGlyph: FC<ITypeGlyphProps> = ({ type = "Task" }) => {
  const style: HueStyle = { "--label-hue": TYPE_HUE[type] };
  return (
    <span className={scss.typeGlyph} style={style} aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
        {type === "Task" && <path d="m3.5 8.5 3 3 6-7" />}
        {type === "Bug" && <circle cx="8" cy="8" r="4" fill="currentColor" stroke="none" />}
        {type === "Feature" && <path d="M8 3.5v9M3.5 8h9" />}
        {type === "Improvement" && <path d="M8 12.5v-9M4 7.5l4-4 4 4" />}
      </svg>
    </span>
  );
};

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
