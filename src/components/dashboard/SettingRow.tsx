import type { FC, ReactNode } from "react";
import form from "@/src/ui/form/form.module.scss";
import scss from "./Section.module.scss";

interface ISettingRowProps {
  title: string;
  description?: string;
  // Takes the description's place: a failed save doesn't stretch the row.
  error?: string;
  // A short control (a switch, one button) stays beside the text in a narrow
  // column too.
  inline?: boolean;
  // The row's one control; none when there's only something to say.
  children?: ReactNode;
}

// One setting inside a card: what it does on the left, its control on the
// right. Several related settings share a card instead of a card each.
const SettingRow: FC<ISettingRowProps> = ({ title, description, error, inline = false, children }) => (
  <div className={`${scss.setting} ${inline ? scss.settingInline : ""}`}>
    <div className={scss.settingText}>
      <h3 className={scss.settingTitle}>{title}</h3>
      {error ? (
        <p role="alert" className={form.error}>
          {error}
        </p>
      ) : (
        description && <p className={scss.description}>{description}</p>
      )}
    </div>
    {children && <div className={scss.settingControl}>{children}</div>}
  </div>
);

export default SettingRow;
