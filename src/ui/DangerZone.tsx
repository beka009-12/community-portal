import type { FC, ReactNode } from "react";
import scss from "./form/form.module.scss";

interface IDangerZoneProps {
  // What deleting does, in one sentence.
  text: string;
  // The ConfirmButton.
  children: ReactNode;
}

// The end of an edit dialog: deleting lives next to editing, so the page
// itself carries no destructive buttons.
const DangerZone: FC<IDangerZoneProps> = ({ text, children }) => (
  <div className={scss.dangerZone}>
    <p>{text}</p>
    {children}
  </div>
);

export default DangerZone;
