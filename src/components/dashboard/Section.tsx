import type { FC, ReactNode } from "react";
import scss from "./Section.module.scss";

interface ISectionProps {
  title: string;
  description?: string;
  id?: string;
  children: ReactNode;
}

// A settings row: what it is on the left, the controls on the right; on a
// phone the title sits above. Sections are divided by a rule, not boxed.
const Section: FC<ISectionProps> = ({ title, description, id, children }) => (
  <section className={scss.Section} aria-labelledby={id ? `${id}-title` : undefined}>
    <header className={scss.head}>
      <h2 id={id ? `${id}-title` : undefined} className={scss.title}>
        {title}
      </h2>
      {description && <p className={scss.description}>{description}</p>}
    </header>
    <div className={scss.body}>{children}</div>
  </section>
);

export default Section;
