import type { FC, ReactNode } from "react";
import scss from "./Section.module.scss";

interface ISettingButtonProps {
  title: string;
  // The mark on the right: a chevron for a dialog, the action's own icon.
  icon: ReactNode;
  tone?: "neutral" | "danger";
  disabled?: boolean;
  onClick: () => void;
}

// A setting that is one action: the whole well is the button, like a link
// row, with no pill inside it. Opens the dialog that says the rest.
const SettingButton: FC<ISettingButtonProps> = ({ title, icon, tone = "neutral", disabled = false, onClick }) => (
  <button
    type="button"
    className={`${scss.setting} ${scss.settingButton}`}
    data-tone={tone === "danger" ? "danger" : undefined}
    disabled={disabled}
    aria-haspopup="dialog"
    onClick={onClick}
  >
    <span className={scss.settingTitle}>{title}</span>
    <span className={scss.settingIcon} aria-hidden="true">
      {icon}
    </span>
  </button>
);

export default SettingButton;
