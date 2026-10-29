import type { CSSProperties, FC } from "react";
import Link from "next/link";
import { labelHue } from "@/src/lib/tasks";
import scss from "./Tasks.module.scss";

type LabelStyle = CSSProperties & Record<"--label-hue", number>;

export const labelStyle = (label: string): LabelStyle => ({ "--label-hue": labelHue(label) });

interface ITaskLabelsProps {
  labels: readonly string[];
  // Each label opens this, e.g. the board filtered by it. Without it the
  // labels are plain plates, phrasing content for a row that is a link itself.
  href?: (label: string) => string;
}

const TaskLabels: FC<ITaskLabelsProps> = ({ labels, href }) => {
  if (labels.length === 0) return null;
  if (!href) {
    return (
      <span className={scss.labels}>
        {labels.map((label) => (
          <span key={label} className={scss.label} style={labelStyle(label)}>
            {label}
          </span>
        ))}
      </span>
    );
  }
  return (
    <ul className={scss.labels} aria-label="Метки">
      {labels.map((label) => (
        <li key={label}>
          <Link href={href(label)} className={scss.label} style={labelStyle(label)}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default TaskLabels;
