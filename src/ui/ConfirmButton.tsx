"use client";

import { type FC, useState } from "react";
import Dialog from "./Dialog";
import scss from "./form/form.module.scss";

interface IConfirmButtonProps {
  // The button on the page.
  label: string;
  // The dialog's question: «Удалить задачу?».
  title: string;
  // What happens, in a sentence or two.
  description?: string;
  // The dialog's button names the action again («Удалить задачу»), never «Да».
  confirmLabel: string;
  pendingLabel?: string;
  // Red for what can't be undone; neutral for what can (block, a new password).
  tone?: "danger" | "neutral";
  // "small" in lists and danger zones; "regular" beside full-size buttons.
  size?: "small" | "regular";
  // Throws a user-facing message on failure.
  onConfirm: () => Promise<void>;
}

// Asks in a modal before an action that's hard to take back (user,
// 2026-11-23: every confirmation is a modal). Inside another dialog it
// opens on top of it; closing it leaves that one open (Dialog.tsx).
const ConfirmButton: FC<IConfirmButtonProps> = ({
  label,
  title,
  description,
  confirmLabel,
  pendingLabel = "Удаляем…",
  tone = "danger",
  size = "small",
  onConfirm,
}) => {
  const danger = tone === "danger";
  const trigger =
    size === "small"
      ? `${scss.smallButton} ${danger ? scss.smallDanger : ""}`
      : `${scss.button} ${danger ? scss.buttonDanger : scss.buttonGhost}`;
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    if (pending) return;
    setOpen(false);
    setError(null);
  };

  const confirm = async () => {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      setOpen(false);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Не получилось. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <button type="button" className={trigger} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {label}
      </button>
      <Dialog open={open} title={title} description={description} size="sm" confirmDiscard={false} onClose={close}>
        <div className={scss.actions} data-actions>
          {error && (
            <p role="alert" className={scss.alert}>
              {error}
            </p>
          )}
          <button type="button" className={`${scss.button} ${scss.buttonGhost}`} disabled={pending} onClick={close}>
            Отмена
          </button>
          <button
            type="button"
            className={`${scss.button} ${danger ? scss.buttonDangerSolid : ""}`}
            disabled={pending}
            aria-busy={pending}
            onClick={() => void confirm()}
          >
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </Dialog>
    </>
  );
};

export default ConfirmButton;
