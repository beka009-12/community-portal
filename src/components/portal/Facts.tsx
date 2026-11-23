import type { FC, ReactNode } from "react";
import scss from "./Kit.module.scss";

export interface IFact {
  label: string;
  value: ReactNode;
}

interface IFactsProps {
  facts: IFact[];
}

// Label on the left, value on the right: the facts of a page's right column.
// In a wide main column the pairs go into columns (Kit.module.scss).
const Facts: FC<IFactsProps> = ({ facts }) => (
  <div className={scss.factsBox}>
    <dl className={scss.facts}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  </div>
);

export default Facts;
