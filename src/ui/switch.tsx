import type { FC } from "react";
import scss from "./switch.module.scss";

interface ISwitchProps {
  label: string;
  checked: boolean;
  // Saving: stays focusable, the owner ignores further changes.
  busy?: boolean;
  onChange: (checked: boolean) => void;
}

// For a setting that applies at once. The label is for screen readers: the
// visible name is the SettingRow's title.
const Switch: FC<ISwitchProps> = ({ label, checked, busy = false, onChange }) => (
  <label className={scss.Switch}>
    <input
      type="checkbox"
      role="switch"
      aria-label={label}
      aria-busy={busy}
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
  </label>
);

export default Switch;
