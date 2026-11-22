import type { FC, ReactNode } from "react";
import scss from "./Kit.module.scss";

interface IColumnsProps {
  // The right column: facts, the calendar, side actions. Under the page on
  // narrow screens.
  aside: ReactNode;
  children: ReactNode;
}

export const Columns: FC<IColumnsProps> = ({ aside, children }) => (
  // Its blocks come in one by one (Kit.module.scss), not the whole of it.
  <div className={scss.columns} data-staged="">
    <div className={scss.column}>{children}</div>
    <div className={scss.column}>{aside}</div>
  </div>
);

interface IPairProps {
  children: ReactNode;
}

// Two cards side by side, one under the other when there's no room.
export const Pair: FC<IPairProps> = ({ children }) => <div className={scss.pair}>{children}</div>;
