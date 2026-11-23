import type { FC, ReactNode } from "react";
import scss from "./Section.module.scss";

interface ISectionProps {
  title: string;
  description?: string;
  id?: string;
  // A secondary action for this card only, e.g. «Изменить».
  action?: ReactNode;
  // A phone: no card around it, the content straight on the page (a carousel).
  phoneBare?: boolean;
  className?: string;
  children: ReactNode;
}

// A white card on the grey page: what it is on top, its content below.
const Section: FC<ISectionProps> = ({ title, description, id, action, phoneBare = false, className = "", children }) => (
  <section
    className={`${scss.Section} ${phoneBare ? scss.phoneBare : ""} ${className}`}
    aria-labelledby={id ? `${id}-title` : undefined}
  >
    <header className={scss.head}>
      <div className={scss.headText}>
        <h2 id={id ? `${id}-title` : undefined} className={scss.title}>
          {title}
        </h2>
        {description && <p className={scss.description}>{description}</p>}
      </div>
      {action && <div className={scss.action}>{action}</div>}
    </header>
    <div className={scss.body}>{children}</div>
  </section>
);

export default Section;
