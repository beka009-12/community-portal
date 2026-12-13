"use client";

import { type FC, useState } from "react";
import ConfirmDialog, { type IConfirmDialogProps } from "./confirm-dialog";
import scss from "./form/form.module.scss";

interface IConfirmButtonProps extends Omit<IConfirmDialogProps, "open" | "onClose"> {
  // The button on the page.
  label: string;
  // "small" in lists and danger zones; "regular" beside full-size buttons.
  size?: "small" | "regular";
}

// A button that asks in a modal first. Inside another dialog it opens on
// top of it; closing it leaves that one open (Dialog.tsx).
const ConfirmButton: FC<IConfirmButtonProps> = ({ label, size = "small", ...dialog }) => {
  const danger = (dialog.tone ?? "danger") === "danger";
  const trigger =
    size === "small"
      ? `${scss.smallButton} ${danger ? scss.smallDanger : ""}`
      : `${scss.button} ${danger ? scss.buttonDanger : scss.buttonGhost}`;
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={trigger} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {label}
      </button>
      <ConfirmDialog {...dialog} open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default ConfirmButton;
