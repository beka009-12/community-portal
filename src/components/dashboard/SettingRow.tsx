import type { FC, ReactNode } from "react";
import scss from "./Section.module.scss";

interface ISettingRowProps {
  title: string;
  description?: string;
  // The row's one control.
  children: ReactNode;
}

// One setting inside a card: what it does on the left, its control on the
// right. Several related settings share a card instead of a card each.
const SettingRow: FC<ISettingRowProps> = ({ title, description, children }) => (
  <div className={scss.setting}>
    <div className={scss.settingText}>
      <h3 className={scss.settingTitle}>{title}</h3>
      {description && <p className={scss.description}>{description}</p>}
    </div>
    <div className={scss.settingControl}>{children}</div>
  </div>
);

export default SettingRow;
