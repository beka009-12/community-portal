import type { FC } from "react";
import scss from "./ComingSoon.module.scss";

interface IComingSoonProps {
  children: string;
}

// Stands in for a section until its screen is built.
const ComingSoon: FC<IComingSoonProps> = ({ children }) => {
  return (
    <div className={scss.ComingSoon}>
      <p className={scss.title}>Раздел в разработке</p>
      <p className={scss.text}>{children}</p>
    </div>
  );
};

export default ComingSoon;
