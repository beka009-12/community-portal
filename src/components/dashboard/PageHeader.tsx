import type { FC } from "react";
import scss from "./PageHeader.module.scss";

interface IPageHeaderProps {
  title: string;
  description?: string;
}

const PageHeader: FC<IPageHeaderProps> = ({ title, description }) => {
  return (
    <header className={scss.PageHeader}>
      <h1 className={scss.title}>{title}</h1>
      {description && <p className={scss.description}>{description}</p>}
    </header>
  );
};

export default PageHeader;
