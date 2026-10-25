import type { FC, ReactNode } from "react";
import scss from "./PageHeader.module.scss";

interface IPageHeaderProps {
  title: string;
  description?: string;
  // The screen's one main action, on the right of the title. Everything
  // else on the page is secondary and lives in its card.
  action?: ReactNode;
}

const PageHeader: FC<IPageHeaderProps> = ({ title, description, action }) => {
  return (
    <header className={scss.PageHeader}>
      <div className={scss.text}>
        <h1 className={scss.title}>{title}</h1>
        {description && <p className={scss.description}>{description}</p>}
      </div>
      {action && <div className={scss.action}>{action}</div>}
    </header>
  );
};

export default PageHeader;
